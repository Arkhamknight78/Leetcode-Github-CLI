import { Module } from '@nestjs/common';
import { CliService } from './cli.service';
import { LeetcodeModule } from '../leetcode/leetcode.module';

@Module({
  imports: [LeetcodeModule],
  providers: [CliService],
  exports: [CliService],
})
export class CliModule {}
