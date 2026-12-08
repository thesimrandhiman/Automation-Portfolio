import { test, expect } from '@fixtures';
import { products } from '@data/users';
import { buildCustomer, type Customer } from '@data/customer.factory';
import { parseAmount, roundCents } from '@utils/money';

test.describe('Checkout', () => {
  // not using inventoryPage.startCheckout here so the cart contents get checked
  test('user can buy items end to end', { tag: '@smoke' }, async ({ page, inventoryPage, cartPage, checkoutPage }) => {
    const basket = [products.backpack, products.fleeceJacket];
    await inventoryPage.goto();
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

  test('order totals add up: subtotal + tax = total', { tag: '@regression' }, async ({ inventoryPage, checkoutPage }) => {
    const basket = [products.backpack, products.bikeLight, products.onesie];
    await inventoryPage.startCheckout(...basket);
    await checkoutPage.fillCustomer(buildCustomer());

    // allInnerTexts() doesn't wait, this was flaky on webkit without it
    await expect(checkoutPage.itemPrices).toHaveCount(basket.length);
    await expect(checkoutPage.total).toBeVisible();

    const itemPrices = await checkoutPage.prices();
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
    test(`requires ${m.field}`, { tag: '@regression' }, async ({ inventoryPage, checkoutPage }) => {
      await inventoryPage.startCheckout(products.backpack);

      const customer: Partial<Customer> = buildCustomer();
      delete customer[m.field];
      await checkoutPage.fillCustomer(customer);
      await expect(checkoutPage.error).toContainText(m.error);
    });
  }
});
