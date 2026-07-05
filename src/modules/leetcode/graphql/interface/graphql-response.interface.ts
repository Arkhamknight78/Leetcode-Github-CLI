export interface GraphQLResponse<T> {
  data: T;
  errors?: unknown[];
}
export interface UserProgressResponse {
  userProgressQuestionList: {
    totalNum: number;
    questions: UserProgressQuestion[];
  } | null;
}

export interface UserProgressQuestion {
  translatedTitle: string | null;
  frontendId: string;
  title: string;
  titleSlug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  lastSubmittedAt: number;
  numSubmitted: number;
  questionStatus: 'AC' | 'NOT_STARTED' | 'TRIED';
  lastResult: string;
  topicTags: TopicTag[];
}

export interface TopicTag {
  name: string;
  nameTranslated: string | null;
  slug: string;
}
