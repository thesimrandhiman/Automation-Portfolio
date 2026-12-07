import { test, expect } from '@fixtures';
import { env } from '@config/env';
import { products, users } from '@data/users';
import { type SortOption } from '@pages/InventoryPage';

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  const nameSorts: { option: SortOption; label: string; dir: 1 | -1 }[] = [
    { option: 'az', label: 'A to Z', dir: 1 },
    { option: 'za', label: 'Z to A', dir: -1 },
  ];
  for (const s of nameSorts) {
    test(`sorts by name ${s.label} @regression`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(s.option);
      const names = await inventoryPage.names();
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b) * s.dir));
    });
  }

  const priceSorts: { option: SortOption; label: string; dir: 1 | -1 }[] = [
    { option: 'lohi', label: 'low to high', dir: 1 },
    { option: 'hilo', label: 'high to low', dir: -1 },
  ];
  for (const s of priceSorts) {
    test(`sorts by price ${s.label} @regression`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(s.option);
      const prices = await inventoryPage.prices();
      expect(prices).toEqual([...prices].sort((a, b) => (a - b) * s.dir));
    });
  }

  test('add and remove items updates the cart badge @smoke', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(products.backpack, products.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.removeFromCart(products.bikeLight);
    await expect(inventoryPage.cartBadge).toBeHidden();
  });

  test('every product shows a name, price and image @regression', async ({ inventoryPage }) => {
    const count = await inventoryPage.items.count();
    for (let i = 0; i < count; i++) {
      const item = inventoryPage.items.nth(i);
      await expect(item.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(item.getByRole('img')).toBeVisible();
    }
  });
});

test.describe('Known defects (problem_user)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // known bug - sorting does nothing for problem_user.
  // marked test.fail so it goes red once it's fixed
  test('sorting by price is broken for problem_user @regression', async ({ loginPage, inventoryPage }) => {
    test.fail(true, 'Known defect: sort has no effect for problem_user');
    await loginPage.goto();
    await loginPage.login(users.problem, env.uiPassword);
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});
