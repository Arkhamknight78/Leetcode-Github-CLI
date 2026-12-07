import { Controller, Get } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Connection, ConnectionStates } from 'mongoose';

import { StatsRepository } from '../stats/stats.repository';

class HealthDto {
  @ApiProperty({ enum: ['ok', 'degraded'] }) status: 'ok' | 'degraded';
  @ApiProperty({ enum: ['up', 'down'] }) database: 'up' | 'down';
  @ApiProperty({
    example: 1,
    description: 'Stats documents stored (should be 1)',
  })
  documents: number | null;
}

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly repository: StatsRepository,
  ) {}

  @Get()
  @ApiOkResponse({ type: HealthDto })
  async check(): Promise<HealthDto> {
    const up = this.connection.readyState === ConnectionStates.connected;
    const documents = up
      ? await this.repository.count().catch(() => null)
      : null;
    return {
      status: up ? 'ok' : 'degraded',
      database: up ? 'up' : 'down',
      documents,
    };
  }
}
