import { Module } from '@nestjs/common';

import { GraphqlModule } from './graphql/graphql.module';
import { UserModule } from './user/user.module';
import { SubmissionModule } from './submission/submission.module';
import { ProblemModule } from './problem/problem.module';

@Module({
  imports: [GraphqlModule, UserModule, ProblemModule, SubmissionModule],
  exports: [UserModule, ProblemModule],
})
export class LeetcodeModule {}
