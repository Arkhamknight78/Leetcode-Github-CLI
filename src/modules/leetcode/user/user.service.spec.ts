import { Test, TestingModule } from '@nestjs/testing';
import { SessionExpiredError, UserService } from './user.service';
import { GraphqlService } from '../graphql/graphql.service';

describe('UserService', () => {
  let service: UserService;
  const graphql = { query: jest.fn() };

  beforeEach(async () => {
    graphql.query.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserService, { provide: GraphqlService, useValue: graphql }],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('returns the signed-in user', async () => {
    graphql.query.mockResolvedValue({ userStatus: { isSignedIn: true, username: 'alice' } });
    await expect(service.getCurrentUser()).resolves.toEqual({ username: 'alice' });
  });

  it('rejects an expired session instead of reporting a blank username', async () => {
    graphql.query.mockResolvedValue({ userStatus: { isSignedIn: false, username: '' } });
    await expect(service.findCurrentUser()).resolves.toBeNull();
    await expect(service.getCurrentUser()).rejects.toBeInstanceOf(SessionExpiredError);
  });
});
