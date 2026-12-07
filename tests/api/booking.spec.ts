import { test, expect } from '@fixtures';
import { buildBooking } from '@data/booking.factory';
import { bookingIdListSchema, bookingSchema } from '@schemas/booking.schema';

test.describe('Booking API', () => {
  test('health check responds', { tag: '@smoke' }, async ({ bookingClient }) => {
    const res = await bookingClient.ping();
    expect(res.status()).toBe(201);
  });

  test('lists booking ids matching the contract', { tag: '@smoke' }, async ({ bookingClient }) => {
    const res = await bookingClient.list();
    await expect(res).toBeOK();
    const body = bookingIdListSchema.parse(await res.json());
    expect(body.length).toBeGreaterThan(0);
  });

  test('full CRUD lifecycle of a booking', { tag: '@regression' }, async ({ authedBookingClient }) => {
    const { client, createBooking } = authedBookingClient;
    const payload = buildBooking();

    // Create
    const { bookingid, booking } = await createBooking(payload);
    expect(booking).toEqual(payload);

    // Read
    const fetched = await client.get(bookingid);
    await expect(fetched).toBeOK();
    expect(bookingSchema.parse(await fetched.json())).toEqual(payload);

    // Full update
    const replacement = buildBooking();
    const updated = await client.update(bookingid, replacement);
    await expect(updated).toBeOK();
    expect(await updated.json()).toEqual(replacement);

    // Partial update
    const patched = await client.patch(bookingid, { firstname: 'Patched', totalprice: 999 });
    await expect(patched).toBeOK();
    expect(await patched.json()).toMatchObject({ ...replacement, firstname: 'Patched', totalprice: 999 });

    // Delete - returns 201, not 200
    const deleted = await client.delete(bookingid);
    expect(deleted.status()).toBe(201);
    expect((await client.get(bookingid)).status()).toBe(404);
  });

  test('filters bookings by name', { tag: '@regression' }, async ({ authedBookingClient }) => {
    const { client, createBooking } = authedBookingClient;
    const payload = buildBooking({ firstname: `Filter${Date.now()}` });
    const { bookingid } = await createBooking(payload);

    const res = await client.list({ firstname: payload.firstname, lastname: payload.lastname });
    await expect(res).toBeOK();
    const ids = bookingIdListSchema.parse(await res.json()).map((b) => b.bookingid);
    expect(ids).toContain(bookingid);
  });

  test('returns 404 for a booking that does not exist', { tag: '@regression' }, async ({ bookingClient }) => {
    const res = await bookingClient.get(999_999_999);
    expect(res.status()).toBe(404);
  });
});
