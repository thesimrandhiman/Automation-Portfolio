import { type Locator, type Page } from '@playwright/test';
import { ProductListPage } from './ProductListPage';

export class CartPage extends ProductListPage {
  readonly path = '/cart.html';
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
