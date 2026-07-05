#!/usr/bin/env node
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { CliService } from './modules/cli/cli.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const cli = app.get(CliService);

    await cli.run();
  } finally {
    await app.close();
  }
}

void bootstrap();
