import { Injectable } from '@nestjs/common';
import { HttpService } from '../../../common/http/http.service';
import { GraphQLResponse } from './interface/graphql-response.interface';

export class GraphqlError extends Error {
  constructor(readonly errors: unknown[]) {
    super(`LeetCode GraphQL error: ${JSON.stringify(errors).slice(0, 300)}`);
  }
}

@Injectable()
export class GraphqlService {
  constructor(private readonly httpService: HttpService) {}

  async query<T>(
    query: string,
    variables: Record<string, unknown> = {},
  ): Promise<T> {
    const response = await this.httpService.post<GraphQLResponse<T>>(
      '/graphql',
      {
        query,
        variables,
      },
    );

    // GraphQL reports failures in the body with HTTP 200, so surface them.
    if (response.data.errors?.length) {
      throw new GraphqlError(response.data.errors);
    }

    return response.data.data;
  }
}
