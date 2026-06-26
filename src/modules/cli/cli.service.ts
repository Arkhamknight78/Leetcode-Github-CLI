import { Injectable } from '@nestjs/common';
import { Command } from 'commander';

import { UserService } from '../leetcode/user/user.service';
import { ProblemService } from '../leetcode/problem/problem.service';

@Injectable()
export class CliService {
  constructor(
    private readonly userService: UserService,
    private readonly problemService: ProblemService,
  ) {}

  async run(): Promise<void> {
    const program = new Command();

    program
      .name('leetcode-sync')
      .description('Sync LeetCode solutions to GitHub');

    program
      .command('login')
      .description('Verify LeetCode session')
      .action(async () => {
        const res = await this.userService.getCurrentUser();
        const userName = res.username;
        console.log(`✓ Logged in as ${userName}`);
      });
    program
      .command('stats')
      .description('Show LeetCode statistics')
      .action(async () => {
        const stats = await this.problemService.getSolvedProblemsStats();

        console.dir(stats.userProfileUserQuestionProgressV2, { depth: null });
      });
    await program.parseAsync(process.argv);
  }
}
