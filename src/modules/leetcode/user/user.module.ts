import { Module } from '@nestjs/common';

import { GraphqlModule } from '../graphql/graphql.module';
import { UserService } from './user.service';

@Module({
  imports: [GraphqlModule],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
