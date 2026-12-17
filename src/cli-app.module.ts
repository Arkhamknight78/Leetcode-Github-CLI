import { resolve } from 'node:path';

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import configuration from './common/config/configuration';
import { CliModule } from './modules/cli/cli.module';

/** Root module for the CLI (src/cli.ts). No HTTP server and no database. */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      // The CLI is linked globally and runs from any folder, so read this
      // project's .env (one level above dist/), not the current folder's.
      envFilePath: resolve(__dirname, '../.env'),
    }),
    CliModule,
  ],
})
export class CliAppModule {}
