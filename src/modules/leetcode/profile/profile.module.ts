import { Module } from '@nestjs/common';

import { GraphqlModule } from '../graphql/graphql.module';
import { ProfileService } from './profile.service';

@Module({
  imports: [GraphqlModule],
  providers: [ProfileService],
  exports: [ProfileService],
})
export class ProfileModule {}
