import { Module } from '@nestjs/common';
import { ProblemService } from './problem.service';
import { GraphqlModule } from '../graphql/graphql.module';
import { UserService } from '../user/user.service';

@Module({
  providers: [ProblemService, UserService],
  imports: [GraphqlModule],
  exports: [ProblemService],
})
export class ProblemModule {}
