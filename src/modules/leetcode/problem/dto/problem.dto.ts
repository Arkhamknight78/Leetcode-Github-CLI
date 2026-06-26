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