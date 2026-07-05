export interface SolvedProblemsStatsDto {
  userProfileUserQuestionProgressV2: {
    numAcceptedQuestions: DifficultyCount[];
    numFailedQuestions: DifficultyCount[];
    numUntouchedQuestions: DifficultyCount[];
    userSessionBeatsPercentage: BeatsPercentage[];
    totalQuestionBeatsPercentage: number;
  };
}

interface DifficultyCount {
  difficulty: 'ALL' | 'EASY' | 'MEDIUM' | 'HARD';
  count: number;
}

interface BeatsPercentage {
  difficulty: 'ALL' | 'EASY' | 'MEDIUM' | 'HARD';
  percentage: number;
}

export interface ProblemDto {
  frontendId: string;
  title: string;
  titleSlug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: string;
  lastSubmittedAt: number;
  numSubmitted: number;
  topicTags: TopicTagDto[];
}

export interface TopicTagDto {
  name: string;
  slug: string;
}
