import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { SYNC_TOKEN_HEADER } from './modules/stats/guards/sync-token.guard';

/** HTTP API entry point. The CLI lives in src/cli.ts. */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api/v1');
  app.enableShutdownHooks();

  const origins = config.get<string[]>('cors.allowedOrigins') ?? [];
  app.enableCors({
    origin: origins.length ? origins : false,
    methods: ['GET'],
  });

  const docs = new DocumentBuilder()
    .setTitle('leetcode-sync API')
    .setDescription(
      'Serves synced LeetCode profile stats. Data is fetched from LeetCode only on POST /sync, never on reads.',
    )
    .setVersion('1.0')
    .addApiKey({ type: 'apiKey', in: 'header', name: SYNC_TOKEN_HEADER }, SYNC_TOKEN_HEADER)
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, docs));

  const port = config.get<number>('port') ?? 3000;
  await app.listen(port);
  Logger.log(`API listening on :${port} — docs at /docs`, 'Bootstrap');
}

void bootstrap();
