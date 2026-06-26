export interface ProgressResponse {
  userProgressQuestionList: {
    totalNum: number;
    questions: ProgressQuestion[];
  };
}

export interface ProgressQuestion {
  frontendId: string;
  title: string;
  titleSlug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  lastSubmittedAt: number;
  numSubmitted: number;
  questionStatus: string;
  lastResult: string;
  topicTags: {
    name: string;
    slug: string;
  }[];
}
