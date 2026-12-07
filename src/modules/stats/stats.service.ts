import {
  BadGatewayException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ProfileService } from '../leetcode/profile/profile.service';
import { StatsRepository } from './stats.repository';
import { StatsDto, SyncResultDto } from './dto/stats.dto';

@Injectable()
export class StatsService {
  private readonly logger = new Logger(StatsService.name);

  constructor(
    private readonly profileService: ProfileService,
    private readonly repository: StatsRepository,
    private readonly config: ConfigService,
  ) {}

  private get username(): string {
    return this.config.getOrThrow<string>('leetcode.username');
  }

  /** Serve the last synced stats. Never calls LeetCode. */
  async getStats(): Promise<StatsDto> {
    const stats = await this.repository.findByUsername(this.username);
    if (!stats) {
      throw new NotFoundException(
        'Stats have not been synced yet. Call POST /api/v1/sync.',
      );
    }
    return stats;
  }

  /**
   * Fetch fresh stats from LeetCode and overwrite the stored copy.
   * If LeetCode fails, the previous stats are left untouched.
   */
  async sync(): Promise<SyncResultDto> {
    const username = this.username;

    let stats: StatsDto;
    try {
      const profile = await this.profileService.getPublicProfile(username);
      stats = { ...profile, fetchedAt: new Date().toISOString() };
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      this.logger.error(`LeetCode fetch failed for ${username}: ${reason}`);
      throw new BadGatewayException(
        `Could not fetch stats from LeetCode: ${reason}`,
      );
    }

    await this.repository.replaceLatest(stats);
    this.logger.log(`Synced ${username}: ${stats.solved.all} solved`);

    return { username, solved: stats.solved.all, fetchedAt: stats.fetchedAt };
  }
}
