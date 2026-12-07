import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ProfileModule } from '../leetcode/profile/profile.module';
import {
  LeetCodeStats,
  LeetCodeStatsSchema,
} from './schemas/leetcode-stats.schema';
import { StatsController } from './stats.controller';
import { StatsRepository } from './stats.repository';
import { StatsService } from './stats.service';
import { SyncTokenGuard } from './guards/sync-token.guard';

@Module({
  imports: [
    ProfileModule,
    MongooseModule.forFeature([
      { name: LeetCodeStats.name, schema: LeetCodeStatsSchema },
    ]),
  ],
  controllers: [StatsController],
  providers: [StatsService, StatsRepository, SyncTokenGuard],
  exports: [StatsRepository],
})
export class StatsModule {}
