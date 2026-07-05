import { Injectable } from '@nestjs/common';

import { GraphqlService } from '../graphql/graphql.service';
import {
  USER_PROFILE_QUESTION_PROGRESS,
  USER_PROGRESS_QUERY,
} from '../graphql/queries/user-progress.query';
import { ProblemDto, SolvedProblemsStatsDto } from './dto/problem.dto';
import { UserService } from '../user/user.service';
import {
  UserProgressQuestion,
  UserProgressResponse,
} from '../graphql/interface/graphql-response.interface';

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

  async list(skip = 0, limit = 50): Promise<ProblemDto[]> {
    const response = await this.graphqlService.query<UserProgressResponse>(
      USER_PROGRESS_QUERY,
      {
        filters: {
          skip,
          limit,
        },
      },
    );

    const questions = response.userProgressQuestionList?.questions ?? [];

    return questions.map((question) => this.mapQuestion(question));
  }

  async listAll(): Promise<ProblemDto[]> {
    const limit = 50;
    let skip = 0;
    const problems: ProblemDto[] = [];

    while (true) {
      const response = await this.graphqlService.query<UserProgressResponse>(
        USER_PROGRESS_QUERY,
        {
          filters: {
            skip,
            limit,
          },
        },
      );

      const questions = response.userProgressQuestionList?.questions ?? [];
      problems.push(...questions.map((question) => this.mapQuestion(question)));

      if (questions.length < limit) {
        break;
      }

      skip += limit;
    }

    return problems;
  }

  private mapQuestion(question: UserProgressQuestion): ProblemDto {
    return {
      frontendId: question.frontendId,
      title: question.title,
      titleSlug: question.titleSlug,
      difficulty: question.difficulty,
      status: question.questionStatus,
      lastSubmittedAt: question.lastSubmittedAt,
      numSubmitted: question.numSubmitted,
      topicTags: question.topicTags,
    };
  }
}
