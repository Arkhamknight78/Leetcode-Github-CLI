import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosResponse } from 'axios';

const REQUEST_TIMEOUT_MS = 15_000;

@Injectable()
export class HttpService {
  private readonly client: AxiosInstance;

  constructor(
    @Inject(ConfigService)
    private readonly config: ConfigService,
  ) {
    const session = this.config.get<string>('leetcode.session');

    this.client = axios.create({
      baseURL: 'https://leetcode.com',
      timeout: REQUEST_TIMEOUT_MS,
      headers: {
        // Public queries work without a session, so only send the cookie when set.
        ...(session ? { Cookie: `LEETCODE_SESSION=${session}` } : {}),
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
        Origin: 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0 (leetcode-sync)',
      },
    });
  }

  post<T>(url: string, body: unknown): Promise<AxiosResponse<T>> {
    return this.client.post<T>(url, body);
  }
}
