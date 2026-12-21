import '../support/resetApp.js';
import { expect } from '@wdio/globals';
import CatalogScreen, { type SortOrder } from '../../src/screens/CatalogScreen.js';
import ProductScreen from '../../src/screens/ProductScreen.js';
import MenuScreen from '../../src/screens/MenuScreen.js';
import LoginScreen from '../../src/screens/LoginScreen.js';
import { products, users } from '../../src/data/testData.js';

const byName = (dir: 1 | -1) => (a: string, b: string) => a.localeCompare(b) * dir;
const byPrice = (dir: 1 | -1) => (a: number, b: number) => (a - b) * dir;

describe('Catalog', () => {
  beforeEach(async () => {
    await CatalogScreen.waitForLoaded();
  });

  it('shows the product catalogue @smoke', async () => {
    const names = await CatalogScreen.visibleNames();
    expect(names.length).toBeGreaterThanOrEqual(2);
    expect(names).toContain(products.backpack.name);
  });

  const nameSorts: [SortOrder, 1 | -1][] = [['nameAsc', 1], ['nameDesc', -1]];
  for (const [order, dir] of nameSorts) {
    it(`sorts by ${order} @regression`, async () => {
      await CatalogScreen.sortBy(order);
      const names = await CatalogScreen.visibleNames();
      expect(names).toEqual([...names].sort(byName(dir)));
    });
  }

  const priceSorts: [SortOrder, 1 | -1, number][] = [
    ['priceAsc', 1, products.onesie.price],
    ['priceDesc', -1, products.fleeceJacket.price],
  ];
  for (const [order, dir, firstPrice] of priceSorts) {
    it(`sorts by ${order} @regression`, async () => {
      await CatalogScreen.sortBy(order);
      const prices = await CatalogScreen.visiblePrices();
      expect(prices).toEqual([...prices].sort(byPrice(dir)));
      expect(prices[0]).toBe(firstPrice);
    });
  }

  it('product details match the catalogue @regression', async () => {
    await CatalogScreen.openProduct(products.backpack.name);
    await expect(ProductScreen.name).toHaveText(products.backpack.name);
    expect(await ProductScreen.getPrice()).toBe(products.backpack.price);
  });

  // visual@example.com gets random prices
  it('[finding] visual user sees wrong prices @regression', async () => {
    await MenuScreen.goToLogin();
    await LoginScreen.login(users.visual.username, users.visual.password);
    await CatalogScreen.waitForLoaded();
    await CatalogScreen.sortBy('nameAsc');
    const [firstName] = await CatalogScreen.visibleNames();
    const [firstPrice] = await CatalogScreen.visiblePrices();
    expect(firstName).toBe(products.backpack.name);
    expect(firstPrice).not.toBe(products.backpack.price);
  });
});
