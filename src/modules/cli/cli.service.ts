import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Command } from 'commander';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import { UserService } from '../leetcode/user/user.service';
import { ProblemService } from '../leetcode/problem/problem.service';
import { ProfileService } from '../leetcode/profile/profile.service';

@Injectable()
export class CliService {
  constructor(
    private readonly userService: UserService,
    private readonly problemService: ProblemService,
    private readonly profileService: ProfileService,
    private readonly config: ConfigService,
  ) {}

  async run(argv: string[] = process.argv): Promise<void> {
    const program = new Command();

    program
      .name('leetcode-sync')
      .description(
        'LeetCode stats from the command line, and the client for the leetcode-sync API',
      );

    program
      .command('login')
      .description('Verify LeetCode session')
      .action(async () => {
        const { username } = await this.userService.getCurrentUser();
        console.log(`✓ Logged in as ${username}`);
      });

    program
      .command('stats')
      .description(
        'Show accepted/failed counts and beats % (needs LEETCODE_SESSION)',
      )
      .action(async () => {
        const stats = await this.problemService.getSolvedProblemsStats();
        console.dir(stats.userProfileUserQuestionProgressV2, { depth: null });
      });

    program
      .command('list')
      .description('List solved problems (needs LEETCODE_SESSION)')
      .option('-a, --all', 'Fetch all problems across all pages')
      .action(async (options: { all?: boolean }) => {
        const problems = options.all
          ? await this.problemService.listAll()
          : await this.problemService.list();

        console.log(`Found ${problems.length} problems\n`);
        for (const p of problems) {
          console.log(
            `${p.frontendId.padStart(4)}  ${p.difficulty.padEnd(6)}  ${p.title}`,
          );
        }
      });

    program
      .command('profile')
      .description('Show public profile stats (no session needed)')
      .option(
        '-u, --username <name>',
        'LeetCode username (defaults to LEETCODE_USERNAME)',
      )
      .option('--json', 'Print raw JSON')
      .action(async (options: { username?: string; json?: boolean }) => {
        const profile = await this.profileService.getPublicProfile(
          this.resolveUsername(options.username),
        );
        if (options.json) {
          console.log(JSON.stringify(profile, null, 2));
          return;
        }
        const { solved, total } = profile;
        console.log(
          `${profile.username}  ·  rank #${profile.ranking.toLocaleString('en-US')}`,
        );
        console.log(`Solved  ${solved.all} / ${total.all}`);
        console.log(`  Easy    ${solved.easy} / ${total.easy}`);
        console.log(`  Medium  ${solved.medium} / ${total.medium}`);
        console.log(`  Hard    ${solved.hard} / ${total.hard}`);
        console.log(
          `Streak  ${profile.streak} days  ·  ${profile.activeDays} active days`,
        );
      });

    program
      .command('export')
      .description(
        'Write public stats to a JSON file (same shape as GET /api/v1/stats)',
      )
      .option(
        '-u, --username <name>',
        'LeetCode username (defaults to LEETCODE_USERNAME)',
      )
      .option('-o, --out <file>', 'Output file', 'stats.json')
      .action(async (options: { username?: string; out: string }) => {
        const profile = await this.profileService.getPublicProfile(
          this.resolveUsername(options.username),
        );
        const out = resolve(options.out);
        await mkdir(dirname(out), { recursive: true });
        await writeFile(
          out,
          JSON.stringify(
            { ...profile, fetchedAt: new Date().toISOString() },
            null,
            2,
          ) + '\n',
        );
        console.log(
          `✓ Wrote ${profile.solved.all} solved for ${profile.username} to ${out}`,
        );
      });

    program
      .command('sync')
      .description(
        'Ask the deployed API to refresh its stored stats (POST /api/v1/sync)',
      )
      .option('--url <url>', 'API base URL (defaults to LEETCODE_SYNC_API_URL)')
      .action(async (options: { url?: string }) => {
        const baseUrl = options.url ?? this.config.get<string>('sync.apiUrl');
        const token = this.config.get<string>('sync.token');
        if (!baseUrl)
          throw new Error('Set LEETCODE_SYNC_API_URL or pass --url');
        if (!token)
          throw new Error('Set SYNC_TOKEN to the value configured on the API');

        const { data } = await axios.post<{
          username: string;
          solved: number;
          fetchedAt: string;
        }>(
          `${baseUrl.replace(/\/$/, '')}/api/v1/sync`,
          {},
          // Free hosts can take ~1 min to wake from sleep.
          { headers: { 'x-sync-token': token }, timeout: 90_000 },
        );
        console.log(
          `✓ Synced ${data.username}: ${data.solved} solved at ${data.fetchedAt}`,
        );
      });

    await program.parseAsync(argv);
  }

  private resolveUsername(explicit?: string): string {
    const username = explicit ?? this.config.get<string>('leetcode.username');
    if (!username) throw new Error('Pass --username or set LEETCODE_USERNAME');
    return username;
  }
}
