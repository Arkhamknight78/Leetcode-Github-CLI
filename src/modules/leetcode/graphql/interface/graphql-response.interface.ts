export interface GraphQLResponse<T> {
  data: T;
  errors?: unknown[];
}
