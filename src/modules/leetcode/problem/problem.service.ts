import { Injectable } from '@nestjs/common';

import { GraphqlService } from '../graphql/graphql.service';
import { USER_PROFILE_QUESTION_PROGRESS } from '../graphql/queries/user-progress.query';
import { SolvedProblemsStatsDto } from './dto/problem.dto';
import { UserService } from '../user/user.service';

@Injectable()
export class ProblemService {
  constructor(
    private readonly graphqlService: GraphqlService,
    private readonly userService: UserService,
  ) {}

  async getSolvedProblemsStats(): Promise<SolvedProblemsStatsDto> {
    const { username } = await this.userService.getCurrentUser();

    return this.graphqlService.query<SolvedProblemsStatsDto>(
      USER_PROFILE_QUESTION_PROGRESS,
      {
        userSlug: username,
      },
    );
  }
}
