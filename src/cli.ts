#!/usr/bin/env node
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { isAxiosError } from 'axios';

import { CliAppModule } from './cli-app.module';
import { CliService } from './modules/cli/cli.service';

/** CLI entry point. The HTTP API lives in src/main.ts. */
async function bootstrap() {
  // logger: false keeps Nest's startup logs out of command output.
  const app = await NestFactory.createApplicationContext(CliAppModule, {
    logger: false,
  });

  try {
    await app.get(CliService).run();
  } catch (err) {
    const message = isAxiosError(err)
      ? `${err.response?.status ?? 'network error'} ${JSON.stringify(err.response?.data ?? err.message)}`
      : err instanceof Error
        ? err.message
        : String(err);
    console.error(`✗ ${message}`);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

void bootstrap();
