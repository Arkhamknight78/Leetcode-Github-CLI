import { Test, TestingModule } from '@nestjs/testing';
import { GraphqlError, GraphqlService } from './graphql.service';
import { HttpService } from '../../../common/http/http.service';

describe('GraphqlService', () => {
  let service: GraphqlService;
  const http = { post: jest.fn() };

  beforeEach(async () => {
    http.post.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [GraphqlService, { provide: HttpService, useValue: http }],
    }).compile();

    service = module.get<GraphqlService>(GraphqlService);
  });

  it('returns the data payload', async () => {
    http.post.mockResolvedValue({ data: { data: { ok: true } } });
    await expect(service.query('{ ok }')).resolves.toEqual({ ok: true });
  });

  it('throws when the response carries GraphQL errors', async () => {
    http.post.mockResolvedValue({ data: { data: null, errors: [{ message: 'boom' }] } });
    await expect(service.query('{ ok }')).rejects.toBeInstanceOf(GraphqlError);
  });
});
