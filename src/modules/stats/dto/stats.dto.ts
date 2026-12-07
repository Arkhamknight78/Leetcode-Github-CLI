import { ApiProperty } from '@nestjs/swagger';
import {
  DifficultyCounts,
  NamedCount,
  PublicProfileDto,
} from '../../leetcode/profile/profile.dto';

export class DifficultyCountsDto implements DifficultyCounts {
  @ApiProperty({ example: 961 }) all: number;
  @ApiProperty({ example: 289 }) easy: number;
  @ApiProperty({ example: 520 }) medium: number;
  @ApiProperty({ example: 152 }) hard: number;
}

export class NamedCountDto implements NamedCount {
  @ApiProperty({ example: 'Dynamic Programming' }) name: string;
  @ApiProperty({ example: 164 }) solved: number;
}

/** Response of GET /api/v1/stats — the contract the portfolio consumes. */
export class StatsDto implements PublicProfileDto {
  @ApiProperty({ example: 'VinayakS78' }) username: string;
  @ApiProperty({ type: DifficultyCountsDto }) solved: DifficultyCountsDto;
  @ApiProperty({
    type: DifficultyCountsDto,
    description: 'Problems available on LeetCode',
  })
  total: DifficultyCountsDto;
  @ApiProperty({ example: 41312 }) ranking: number;
  @ApiProperty({ example: 90, description: 'Current daily streak' })
  streak: number;
  @ApiProperty({ example: 206 }) activeDays: number;
  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'number' },
    description: 'Unix-seconds timestamp (as string) to submissions that day',
  })
  calendar: Record<string, number>;
  @ApiProperty({ type: [NamedCountDto] }) languages: NamedCountDto[];
  @ApiProperty({
    type: [NamedCountDto],
    description: 'Top 8 topics by problems solved',
  })
  topTags: NamedCountDto[];
  @ApiProperty({
    format: 'date-time',
    description: 'When this data was fetched from LeetCode',
  })
  fetchedAt: string;
}

export class SyncResultDto {
  @ApiProperty({ example: 'VinayakS78' }) username: string;
  @ApiProperty({ example: 961 }) solved: number;
  @ApiProperty({ format: 'date-time' }) fetchedAt: string;
}
