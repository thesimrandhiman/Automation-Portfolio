import { test, expect } from '@fixtures';
import { products } from '@data/users';
import { buildCustomer } from '@data/customer.factory';
import { parseAmount, roundCents } from '@utils/money';

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('user can buy items end to end @smoke', async ({ page, inventoryPage, cartPage, checkoutPage }) => {
    const basket = [products.backpack, products.fleeceJacket];
    await inventoryPage.addToCart(...basket);
    await inventoryPage.openCart();

    await expect(cartPage.itemNames).toHaveText(basket);
    await cartPage.checkout();

    await checkoutPage.fillCustomer(buildCustomer());
    await expect(page).toHaveURL(/checkout-step-two/);

    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    await expect(checkoutPage.cartBadge).toBeHidden();
  });

  test('order totals add up: subtotal + tax = total @regression', async ({ inventoryPage, cartPage, checkoutPage }) => {
    const basket = [products.backpack, products.bikeLight, products.onesie];
    await inventoryPage.addToCart(...basket);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillCustomer(buildCustomer());

    // allInnerTexts() doesn't wait, this was flaky on webkit without it
    await expect(checkoutPage.itemPrices).toHaveCount(basket.length);
    await expect(checkoutPage.total).toBeVisible();

    const itemPrices = (await checkoutPage.itemPrices.allInnerTexts()).map(parseAmount);
    const subtotal = parseAmount(await checkoutPage.subtotal.innerText());
    const tax = parseAmount(await checkoutPage.tax.innerText());
    const total = parseAmount(await checkoutPage.total.innerText());

    expect(subtotal).toBe(roundCents(itemPrices.reduce((a, b) => a + b, 0)));
    expect(total).toBe(roundCents(subtotal + tax));
  });

  const missingFields = [
    { field: 'firstName', error: 'First Name is required' },
    { field: 'lastName', error: 'Last Name is required' },
    { field: 'postalCode', error: 'Postal Code is required' },
  ] as const;

  for (const m of missingFields) {
    test(`requires ${m.field} @regression`, async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(products.backpack);
      await inventoryPage.openCart();
      await cartPage.checkout();

      const customer: Partial<ReturnType<typeof buildCustomer>> = buildCustomer();
      delete customer[m.field];
      await checkoutPage.fillCustomer(customer);
      await expect(checkoutPage.error).toContainText(m.error);
    });
  }
});
