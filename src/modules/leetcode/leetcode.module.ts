import { Module } from '@nestjs/common';

import { GraphqlModule } from './graphql/graphql.module';
import { UserModule } from './user/user.module';
import { SubmissionModule } from './submission/submission.module';
import { ProblemModule } from './problem/problem.module';
import { ProfileModule } from './profile/profile.module';

@Module({
  imports: [
    GraphqlModule,
    UserModule,
    ProblemModule,
    ProfileModule,
    SubmissionModule,
  ],
  exports: [UserModule, ProblemModule, ProfileModule],
})
export class LeetcodeModule {}
