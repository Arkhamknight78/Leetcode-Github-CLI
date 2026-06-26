import { Injectable } from '@nestjs/common';

import { GraphqlService } from '../graphql/graphql.service';
import { UserStatusResponse } from 'src/modules/leetcode/user/user.interface';
import { CurrentUserDto } from './user.dto';

@Injectable()
export class UserService {
  constructor(private readonly graphqlService: GraphqlService) {}

  async getCurrentUser(): Promise<CurrentUserDto> {
    const response = await this.graphqlService.query<UserStatusResponse>(`
        query {
          userStatus {
            username
          }
        }
      `);

    return {
      username: response.userStatus.username,
    };
  }
}
