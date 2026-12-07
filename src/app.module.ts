import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import configuration from './common/config/configuration';
import { validateApiEnv } from './common/config/validate-api-env';
import { StatsModule } from './modules/stats/stats.module';
import { HealthModule } from './modules/health/health.module';
import { RootController } from './root.controller';

/** Root module for the HTTP API (src/main.ts). */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate: validateApiEnv,
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('mongodb.uri'),
        serverSelectionTimeoutMS: 5_000,
      }),
    }),
    StatsModule,
    HealthModule,
  ],
  controllers: [RootController],
})
export class AppModule {}
