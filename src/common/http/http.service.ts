import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosResponse } from 'axios';

@Injectable()
export class HttpService {
  private readonly client: AxiosInstance;

  constructor(
    @Inject(ConfigService)
    private readonly config: ConfigService,
  ) {
    this.client = axios.create({
      baseURL: 'https://leetcode.com',
      headers: {
        Cookie: `LEETCODE_SESSION=${this.config.get<string>('leetcode.session')}`,
        Referer: 'https://leetcode.com',
        Origin: 'https://leetcode.com',
      },
    });
  }

  post<T>(url: string, body: unknown): Promise<AxiosResponse<T>> {
    return this.client.post<T>(url, body);
  }
}
