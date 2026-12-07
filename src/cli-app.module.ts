import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import configuration from './common/config/configuration';
import { CliModule } from './modules/cli/cli.module';

/** Root module for the CLI (src/cli.ts). No HTTP server and no database. */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    CliModule,
  ],
})
export class CliAppModule {}
