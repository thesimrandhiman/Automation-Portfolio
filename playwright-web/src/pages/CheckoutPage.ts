import { expect, type Locator, type Page } from '@playwright/test';
import { ProductListPage } from './ProductListPage';
import { type Customer } from '@data/customer.factory';

// all three checkout steps live here (info, overview, complete)
export class CheckoutPage extends ProductListPage {
  readonly path = '/checkout-step-one.html';
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly error: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly completeHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.finishButton = page.getByTestId('finish');
    this.error = page.getByTestId('error');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.completeHeader = page.getByTestId('complete-header');
  }

  async fillCustomer(customer: Partial<Customer>): Promise<void> {
    if (customer.firstName !== undefined) await this.fillAndCheck(this.firstName, customer.firstName);
    if (customer.lastName !== undefined) await this.fillAndCheck(this.lastName, customer.lastName);
    if (customer.postalCode !== undefined) await this.fillAndCheck(this.postalCode, customer.postalCode);
    await this.continueButton.click();
  }

  // webkit sometimes drops a fill right after the page opens (react puts back the empty value).
  // there's nothing on the page to wait for, so fill again until the value sticks
  private async fillAndCheck(field: Locator, value: string): Promise<void> {
    await expect(async () => {
      await field.fill(value);
      await expect(field).toHaveValue(value, { timeout: 1_000 });
    }).toPass({ timeout: 10_000 });
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
