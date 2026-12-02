import { Injectable } from '@nestjs/common';

import { GraphqlService } from '../graphql/graphql.service';
import { UserStatusResponse } from './user.interface';
import { CurrentUserDto } from './user.dto';

export class SessionExpiredError extends Error {
  constructor() {
    super(
      'LEETCODE_SESSION is missing or expired. Copy a fresh LEETCODE_SESSION cookie from leetcode.com.',
    );
  }
}

@Injectable()
export class UserService {
  constructor(private readonly graphqlService: GraphqlService) {}

  /** The signed-in user, or null when the session cookie is missing/expired. */
  async findCurrentUser(): Promise<CurrentUserDto | null> {
    const response = await this.graphqlService.query<UserStatusResponse>(`
        query {
          userStatus {
            isSignedIn
            username
          }
        }
      `);

    const { isSignedIn, username } = response.userStatus;
    return isSignedIn && username ? { username } : null;
  }

  async getCurrentUser(): Promise<CurrentUserDto> {
    const user = await this.findCurrentUser();
    if (!user) throw new SessionExpiredError();
    return user;
  }
}
