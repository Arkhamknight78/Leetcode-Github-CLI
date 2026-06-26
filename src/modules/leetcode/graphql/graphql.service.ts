import { Injectable } from '@nestjs/common';
import { HttpService } from '../../../common/http/http.service';
import { GraphQLResponse } from './interface/graphql-response.interface';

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

    return response.data.data;
  }
}
