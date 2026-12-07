import {
  Controller,
  Get,
  Header,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiHeader,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { StatsService } from './stats.service';
import { StatsDto, SyncResultDto } from './dto/stats.dto';
import { SYNC_TOKEN_HEADER, SyncTokenGuard } from './guards/sync-token.guard';

@ApiTags('stats')
@Controller()
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('stats')
  @Header('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400')
  @ApiOkResponse({ type: StatsDto, description: 'Last synced LeetCode stats' })
  @ApiNotFoundResponse({ description: 'Nothing has been synced yet' })
  getStats(): Promise<StatsDto> {
    return this.statsService.getStats();
  }

  @Post('sync')
  @HttpCode(200)
  @UseGuards(SyncTokenGuard)
  // A plain required header (not an Authorize-button scheme), so Swagger's
  // generated curl always shows it, prefilled with a placeholder instead of the secret.
  @ApiHeader({
    name: SYNC_TOKEN_HEADER,
    required: true,
    description:
      'Shared secret (SYNC_TOKEN). Replace the placeholder before executing.',
    schema: { type: 'string', default: '<SYNC_TOKEN>' },
  })
  @ApiOkResponse({
    type: SyncResultDto,
    description: 'Stats fetched and stored',
  })
  @ApiUnauthorizedResponse({ description: 'Missing or wrong x-sync-token' })
  @ApiBadGatewayResponse({
    description: 'LeetCode could not be reached; stored stats unchanged',
  })
  sync(): Promise<SyncResultDto> {
    return this.statsService.sync();
  }
}
