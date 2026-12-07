import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { LoginPage } from '@pages/LoginPage';
import { InventoryPage } from '@pages/InventoryPage';
import { CartPage } from '@pages/CartPage';
import { CheckoutPage } from '@pages/CheckoutPage';
import { BookingClient } from '@api/BookingClient';

interface Fixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  makeAxeBuilder: () => AxeBuilder;
  bookingClient: BookingClient;
  // push ids into createdIds and they get deleted after the test
  authedBookingClient: { client: BookingClient; createdIds: number[] };
}

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),

  makeAxeBuilder: async ({ page }, use) =>
    use(() => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])),

  bookingClient: async ({ request }, use) => use(new BookingClient(request)),

  authedBookingClient: async ({ request }, use) => {
    const client = new BookingClient(request);
    await client.authenticate();
    const createdIds: number[] = [];
    await use({ client, createdIds });
    // clean up
    for (const id of createdIds) await client.delete(id);
  },
});

export { expect };
