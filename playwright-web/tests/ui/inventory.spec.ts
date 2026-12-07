import { test, expect } from '@fixtures';
import { products, users } from '@data/users';
import { type InventoryPage, type SortOption } from '@pages/InventoryPage';
import { parseAmount } from '@utils/money';

const byName = (a: string, b: string): number => a.localeCompare(b);
const byPrice = (a: string, b: string): number => parseAmount(a) - parseAmount(b);

interface SortCase {
  option: SortOption;
  label: string;
  column: 'itemNames' | 'itemPrices';
  compare: (a: string, b: string) => number;
}

const sortCases: SortCase[] = [
  { option: 'az', label: 'name A to Z', column: 'itemNames', compare: byName },
  { option: 'za', label: 'name Z to A', column: 'itemNames', compare: (a, b) => byName(b, a) },
  { option: 'lohi', label: 'price low to high', column: 'itemPrices', compare: byPrice },
  { option: 'hilo', label: 'price high to low', column: 'itemPrices', compare: (a, b) => byPrice(b, a) },
];

// work out the expected order first so toHaveText can retry
async function sortAndExpectOrder(inventoryPage: InventoryPage, c: SortCase): Promise<void> {
  const column = inventoryPage[c.column];
  await expect(column.first()).toBeVisible();
  const expected = (await column.allInnerTexts()).sort(c.compare);

  await inventoryPage.sortBy(c.option);
  await expect(column).toHaveText(expected);
}

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  for (const c of sortCases) {
    test(`sorts by ${c.label}`, { tag: '@regression' }, async ({ inventoryPage }) => {
      await sortAndExpectOrder(inventoryPage, c);
    });
  }

  test('add and remove items updates the cart badge', { tag: '@smoke' }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(products.backpack, products.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.removeFromCart(products.bikeLight);
    await expect(inventoryPage.cartBadge).toBeHidden();
  });

  test('every product shows a name, price and image', { tag: '@regression' }, async ({ inventoryPage }) => {
    // all() doesn't wait - an empty list would pass otherwise
    await expect(inventoryPage.items).toHaveCount(Object.keys(products).length);

    for (const item of await inventoryPage.items.all()) {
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
  test('sorting by price is broken for problem_user', { tag: '@regression' }, async ({ loginPage, inventoryPage }) => {
    test.fail(true, 'Known defect: sort has no effect for problem_user');
    await loginPage.goto();
    await loginPage.login(users.problem);
    await sortAndExpectOrder(inventoryPage, sortCases.find((c) => c.option === 'lohi')!);
  });
});
