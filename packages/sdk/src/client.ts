import type { CreateAccessRequestParams, AccessRequestDto } from '@virtualsnake9/eaco-shared';
import { EacoApiError, EacoNotApprovedError } from './errors';

export type EacoClientConfig = {
  baseUrl: string;
  token: string | (() => string | Promise<string>);
  fetchImpl?: typeof fetch;
};

export class EacoClient {
  private readonly baseUrl: string;
  private readonly token: EacoClientConfig['token'];
  private readonly fetchImpl: typeof fetch;

  constructor(config: EacoClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.token = config.token;
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  async createRequest(params: CreateAccessRequestParams): Promise<AccessRequestDto> {
    return this.post('/access-requests', params);
  }

  async listRequests(tenantId: string, status?: string): Promise<AccessRequestDto[]> {
    const q = new URLSearchParams({ tenantId });
    if (status) q.set('status', status);
    return this.get(`/access-requests?${q}`);
  }

  async getRequest(id: string): Promise<AccessRequestDto> {
    return this.get(`/access-requests/${id}`);
  }

  async approveRequest(id: string): Promise<AccessRequestDto> {
    return this.post(`/access-requests/${id}/approve`, {});
  }

  async rejectRequest(id: string, reason?: string): Promise<AccessRequestDto> {
    return this.post(`/access-requests/${id}/reject`, { reason });
  }

  async checkApproved(params: {
    tenantId: string;
    resourceType: string;
    resourceId: string;
    action?: string;
  }): Promise<AccessRequestDto> {
    const q = new URLSearchParams({
      tenantId: params.tenantId,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      action: params.action ?? 'access',
    });
    return this.get(`/access-requests/check/approved?${q}`);
  }

  async assertApproved(params: {
    tenantId: string;
    resourceType: string;
    resourceId: string;
    action?: string;
  }): Promise<AccessRequestDto> {
    try {
      return await this.checkApproved(params);
    } catch (e) {
      if (e instanceof EacoApiError && e.status === 403) {
        throw new EacoNotApprovedError(e.message);
      }
      throw e;
    }
  }

  private async resolveToken(): Promise<string> {
    const v = typeof this.token === 'function' ? await this.token() : this.token;
    const t = v.trim();
    if (!t) throw new Error('Eaco SDK: token vacío');
    return t;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = await this.resolveToken();
    const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init.headers as Record<string, string> | undefined),
      },
    });
    const text = await res.text();
    const body = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const message =
        typeof body === 'object' && body && 'message' in body
          ? String((body as { message: string }).message)
          : `Eaco API ${res.status}`;
      throw new EacoApiError(message, res.status, body);
    }
    return body as T;
  }

  private get<T>(path: string): Promise<T> {
    return this.request(path, { method: 'GET' });
  }

  private post<T>(path: string, body: unknown): Promise<T> {
    return this.request(path, { method: 'POST', body: JSON.stringify(body) });
  }
}

export function createEacoClient(config: EacoClientConfig): EacoClient {
  return new EacoClient(config);
}
