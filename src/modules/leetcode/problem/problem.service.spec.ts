import { Test, TestingModule } from '@nestjs/testing';
import { ProblemService } from './problem.service';
import { GraphqlService } from '../graphql/graphql.service';
import { UserService } from '../user/user.service';

describe('ProblemService', () => {
  let service: ProblemService;
  const graphql = { query: jest.fn() };

  beforeEach(async () => {
    graphql.query.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProblemService,
        { provide: GraphqlService, useValue: graphql },
        { provide: UserService, useValue: { getCurrentUser: jest.fn() } },
      ],
    }).compile();

    service = module.get<ProblemService>(ProblemService);
  });

  it('pages through every problem until a short page is returned', async () => {
    const page = (n: number) => ({
      userProgressQuestionList: {
        totalNum: 0,
        questions: Array.from({ length: n }, (_, i) => ({
          frontendId: String(i),
          title: `Q${i}`,
          titleSlug: `q-${i}`,
          difficulty: 'Easy',
          questionStatus: 'SOLVED',
          lastSubmittedAt: 0,
          numSubmitted: 1,
          topicTags: [],
        })),
      },
    });
    graphql.query.mockResolvedValueOnce(page(50)).mockResolvedValueOnce(page(3));

    const problems = await service.listAll();

    expect(problems).toHaveLength(53);
    expect(graphql.query).toHaveBeenCalledTimes(2);
  });
});
