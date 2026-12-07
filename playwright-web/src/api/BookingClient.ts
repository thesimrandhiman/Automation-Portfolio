import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { env } from '@config/env';
import { authResponseSchema, type Booking } from '@schemas/booking.schema';

export interface BookingFilter {
  firstname?: string;
  lastname?: string;
  checkin?: string;
  checkout?: string;
}

export class BookingClient {
  private token?: string;

  constructor(private readonly request: APIRequestContext) {}

  async authenticate(username = env.apiUsername, password = env.apiPassword): Promise<string> {
    const res = await this.request.post('/auth', { data: { username, password } });
    const { token } = authResponseSchema.parse(await res.json());
    this.token = token;
    return token;
  }

  ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  list(filter: BookingFilter = {}): Promise<APIResponse> {
    return this.request.get('/booking', { params: { ...filter } });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  create(booking: Booking): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  update(id: number, booking: Booking, token = this.token): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: this.authHeader(token) });
  }

  patch(id: number, fields: Partial<Booking>, token = this.token): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: fields, headers: this.authHeader(token) });
  }

  delete(id: number, token = this.token): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: this.authHeader(token) });
  }

  private authHeader(token?: string): Record<string, string> {
    return token ? { Cookie: `token=${token}` } : {};
  }
}
