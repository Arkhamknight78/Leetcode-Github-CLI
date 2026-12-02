import { Injectable } from '@nestjs/common';

import { GraphqlService } from '../graphql/graphql.service';
import { PUBLIC_PROFILE_QUERY } from './profile.query';
import {
  DifficultyCounts,
  NamedCount,
  PublicProfileDto,
  PublicProfileResponse,
} from './profile.dto';

const TOP_TAGS = 8;

@Injectable()
export class ProfileService {
  constructor(private readonly graphqlService: GraphqlService) {}

  async getPublicProfile(username: string): Promise<PublicProfileDto> {
    const response = await this.graphqlService.query<PublicProfileResponse>(
      PUBLIC_PROFILE_QUERY,
      { username },
    );
    return ProfileService.toDto(username, response);
  }

  /** Pure mapping from LeetCode's response shape to our contract. */
  static toDto(
    username: string,
    response: PublicProfileResponse,
  ): PublicProfileDto {
    const user = response.matchedUser;
    if (!user) throw new Error(`LeetCode user "${username}" not found`);

    const bySolvedDesc = (a: NamedCount, b: NamedCount) => b.solved - a.solved;

    return {
      username,
      solved: toCounts(user.submitStatsGlobal.acSubmissionNum),
      total: toCounts(response.allQuestionsCount),
      ranking: user.profile.ranking,
      streak: user.userCalendar.streak,
      activeDays: user.userCalendar.totalActiveDays,
      calendar: JSON.parse(
        user.userCalendar.submissionCalendar ?? '{}',
      ) as Record<string, number>,
      languages: user.languageProblemCount
        .map((l) => ({ name: l.languageName, solved: l.problemsSolved }))
        .sort(bySolvedDesc),
      topTags: Object.values(user.tagProblemCounts)
        .flat()
        .map((t) => ({ name: t.tagName, solved: t.problemsSolved }))
        .sort(bySolvedDesc)
        .slice(0, TOP_TAGS),
    };
  }
}

function toCounts(
  rows: { difficulty: string; count: number }[],
): DifficultyCounts {
  const counts: DifficultyCounts = { all: 0, easy: 0, medium: 0, hard: 0 };
  for (const row of rows) {
    const key = row.difficulty.toLowerCase() as keyof DifficultyCounts;
    if (key in counts) counts[key] = row.count;
  }
  return counts;
}
