import { test, expect } from '@fixtures';
import { buildBooking } from '@data/booking.factory';
import { createBookingResponseSchema } from '@schemas/booking.schema';

test.describe('Booking API - auth and security', () => {
  test('valid credentials return a token @smoke', async ({ bookingClient }) => {
    const token = await bookingClient.authenticate();
    expect(token).toMatch(/^\w+$/);
  });

  test('invalid credentials are rejected @regression', async ({ request }) => {
    const res = await request.post('/auth', { data: { username: 'admin', password: 'wrong' } });
    // returns 200 instead of 401 here (noted in README)
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ reason: 'Bad credentials' });
  });

  test('update without a token is forbidden @regression', async ({ authedBookingClient, bookingClient }) => {
    const { client, createdIds } = authedBookingClient;
    const { bookingid } = createBookingResponseSchema.parse(await (await client.create(buildBooking())).json());
    createdIds.push(bookingid);

    const res = await bookingClient.update(bookingid, buildBooking(), undefined);
    expect(res.status()).toBe(403);
  });

  test('delete with a forged token is forbidden @regression', async ({ authedBookingClient, bookingClient }) => {
    const { client, createdIds } = authedBookingClient;
    const { bookingid } = createBookingResponseSchema.parse(await (await client.create(buildBooking())).json());
    createdIds.push(bookingid);

    const res = await bookingClient.delete(bookingid, 'forged-token');
    expect(res.status()).toBe(403);
  });
});
