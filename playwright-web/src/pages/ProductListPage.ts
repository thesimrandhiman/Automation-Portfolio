import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parseAmount } from '@utils/money';

// inventory, cart and checkout overview all render the same item list
export abstract class ProductListPage extends BasePage {
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
  }

  async prices(): Promise<number[]> {
    await this.itemPrices.first().waitFor(); // allInnerTexts() does not auto-wait
    return (await this.itemPrices.allInnerTexts()).map(parseAmount);
  }
}
