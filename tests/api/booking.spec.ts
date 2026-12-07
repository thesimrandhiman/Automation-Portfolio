import { test, expect } from '@fixtures';
import { buildBooking } from '@data/booking.factory';
import { bookingIdListSchema, bookingSchema, createBookingResponseSchema } from '@schemas/booking.schema';

test.describe('Booking API', () => {
  test('health check responds @smoke', async ({ bookingClient }) => {
    const res = await bookingClient.ping();
    expect(res.status()).toBe(201);
  });

  test('lists booking ids matching the contract @smoke', async ({ bookingClient }) => {
    const res = await bookingClient.list();
    expect(res.status()).toBe(200);
    const body = bookingIdListSchema.parse(await res.json());
    expect(body.length).toBeGreaterThan(0);
  });

  test('full CRUD lifecycle of a booking @regression', async ({ authedBookingClient }) => {
    const { client, createdIds } = authedBookingClient;
    const payload = buildBooking();

    // Create
    const created = await client.create(payload);
    expect(created.status()).toBe(200);
    const { bookingid, booking } = createBookingResponseSchema.parse(await created.json());
    createdIds.push(bookingid);
    expect(booking).toEqual(payload);

    // Read
    const fetched = await client.get(bookingid);
    expect(fetched.status()).toBe(200);
    expect(bookingSchema.parse(await fetched.json())).toEqual(payload);

    // Full update
    const replacement = buildBooking();
    const updated = await client.update(bookingid, replacement);
    expect(updated.status()).toBe(200);
    expect(await updated.json()).toEqual(replacement);

    // Partial update
    const patched = await client.patch(bookingid, { firstname: 'Patched', totalprice: 999 });
    expect(patched.status()).toBe(200);
    expect(await patched.json()).toMatchObject({ ...replacement, firstname: 'Patched', totalprice: 999 });

    // Delete
    const deleted = await client.delete(bookingid);
    expect(deleted.status()).toBe(201);
    createdIds.pop();
    expect((await client.get(bookingid)).status()).toBe(404);
  });

  test('filters bookings by name @regression', async ({ authedBookingClient }) => {
    const { client, createdIds } = authedBookingClient;
    const payload = buildBooking({ firstname: `Filter${Date.now()}` });
    const { bookingid } = createBookingResponseSchema.parse(await (await client.create(payload)).json());
    createdIds.push(bookingid);

    const res = await client.list({ firstname: payload.firstname, lastname: payload.lastname });
    const ids = bookingIdListSchema.parse(await res.json()).map((b) => b.bookingid);
    expect(ids).toContain(bookingid);
  });

  test('returns 404 for a booking that does not exist @regression', async ({ bookingClient }) => {
    const res = await bookingClient.get(999_999_999);
    expect(res.status()).toBe(404);
  });
});
