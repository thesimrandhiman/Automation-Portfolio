import { type Locator, type Page } from '@playwright/test';
import { ProductListPage } from './ProductListPage';
import { CartPage } from './CartPage';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage extends ProductListPage {
  readonly path = '/inventory.html';
  readonly title: Locator;
  readonly sortSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('title');
    this.sortSelect = page.getByTestId('product-sort-container');
  }

  item(name: string): Locator {
    return this.items.filter({ has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }) });
  }

  async addToCart(...names: string[]): Promise<void> {
    for (const name of names) {
      await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
    }
  }

  async removeFromCart(name: string): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Remove' }).click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  // read before sorting, so the test can assert with a retrying toHaveText
  async expectedOrder(column: Locator, compare: (a: string, b: string) => number): Promise<string[]> {
    await column.first().waitFor(); // allInnerTexts() does not auto-wait
    return (await column.allInnerTexts()).sort(compare);
  }

  // inventory -> add products -> cart -> checkout info form
  async startCheckout(...names: string[]): Promise<void> {
    await this.goto();
    await this.addToCart(...names);
    await this.openCart();
    await new CartPage(this.page).checkout();
  }
}
