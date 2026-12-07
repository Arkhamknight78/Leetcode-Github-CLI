import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

export const SYNC_TOKEN_HEADER = 'x-sync-token';

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Protects write endpoints with a shared secret sent in the x-sync-token header. */
@Injectable()
export class SyncTokenGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const expected = this.config.get<string>('sync.token');
    if (!expected)
      throw new ForbiddenException('Sync is disabled on this server');

    const request = context.switchToHttp().getRequest<Request>();
    const provided = request.header(SYNC_TOKEN_HEADER);
    // Compare fixed-length digests in constant time to avoid timing leaks.
    if (!provided || !timingSafeEqual(digest(provided), digest(expected))) {
      throw new UnauthorizedException('Invalid sync token');
    }
    return true;
  }
}
