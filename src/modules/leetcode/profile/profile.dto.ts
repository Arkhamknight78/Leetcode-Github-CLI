export type Difficulty = 'all' | 'easy' | 'medium' | 'hard';
export type DifficultyCounts = Record<Difficulty, number>;

export interface NamedCount {
  name: string;
  solved: number;
}

/** Public, cookie-free profile stats. */
export interface PublicProfileDto {
  username: string;
  solved: DifficultyCounts;
  total: DifficultyCounts;
  ranking: number;
  streak: number;
  activeDays: number;
  /** unix-seconds (as string) -> submissions that day */
  calendar: Record<string, number>;
  languages: NamedCount[];
  topTags: NamedCount[];
}

interface DifficultyRow {
  difficulty: 'All' | 'Easy' | 'Medium' | 'Hard';
  count: number;
}

interface TagRow {
  tagName: string;
  problemsSolved: number;
}

export interface PublicProfileResponse {
  allQuestionsCount: DifficultyRow[];
  matchedUser: {
    profile: { ranking: number };
    submitStatsGlobal: { acSubmissionNum: DifficultyRow[] };
    userCalendar: {
      streak: number;
      totalActiveDays: number;
      submissionCalendar: string | null;
    };
    languageProblemCount: { languageName: string; problemsSolved: number }[];
    tagProblemCounts: Record<
      'advanced' | 'intermediate' | 'fundamental',
      TagRow[]
    >;
  } | null;
}
