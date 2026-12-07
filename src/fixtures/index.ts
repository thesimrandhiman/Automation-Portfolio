import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { LoginPage } from '@pages/LoginPage';
import { InventoryPage } from '@pages/InventoryPage';
import { CartPage } from '@pages/CartPage';
import { CheckoutPage } from '@pages/CheckoutPage';
import { BookingClient } from '@api/BookingClient';
import { buildBooking } from '@data/booking.factory';
import { createBookingResponseSchema, type Booking, type CreatedBooking } from '@schemas/booking.schema';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

interface Fixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  // inventory -> add products -> cart -> checkout info form
  startCheckout: (...productNames: string[]) => Promise<void>;
  // fails on critical violations only, full axe output goes in the report
  expectNoCriticalA11yViolations: () => Promise<void>;
  bookingClient: BookingClient;
  authedBookingClient: {
    client: BookingClient;
    // deleted after the test
    createBooking: (payload?: Booking) => Promise<CreatedBooking>;
  };
}

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),

  startCheckout: async ({ inventoryPage, cartPage }, use) =>
    use(async (...productNames) => {
      await inventoryPage.goto();
      await inventoryPage.addToCart(...productNames);
      await inventoryPage.openCart();
      await cartPage.checkout();
    }),

  expectNoCriticalA11yViolations: async ({ page }, use, testInfo) =>
    use(async () => {
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      await testInfo.attach('axe-results', {
        body: JSON.stringify(results.violations, null, 2),
        contentType: 'application/json',
      });
      const critical = results.violations.filter((v) => v.impact === 'critical');
      expect(critical.map((v) => `${v.id}: ${v.help}`), 'critical WCAG violations').toEqual([]);
    }),

  bookingClient: async ({ request }, use) => use(new BookingClient(request)),

  authedBookingClient: async ({ request }, use) => {
    const client = new BookingClient(request);
    await client.authenticate();
    const createdIds: number[] = [];

    const createBooking = async (payload: Booking = buildBooking()): Promise<CreatedBooking> => {
      const res = await client.create(payload);
      await expect(res, 'create booking').toBeOK();
      const created = createBookingResponseSchema.parse(await res.json());
      createdIds.push(created.bookingid);
      return created;
    };

    await use({ client, createBooking });

    // clean up (already deleted ones just 405)
    for (const id of createdIds) await client.delete(id);
  },
});

export { expect };
