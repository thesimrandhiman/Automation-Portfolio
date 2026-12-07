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
    const fields: [Locator, string | undefined][] = [
      [this.firstName, customer.firstName],
      [this.lastName, customer.lastName],
      [this.postalCode, customer.postalCode],
    ];
    const toFill = fields.filter((f): f is [Locator, string] => f[1] !== undefined);

    // on webkit the form sometimes re-renders right after load and wipes the first field,
    // so check the values stuck and refill if not
    await expect(async () => {
      for (const [field, value] of toFill) await field.fill(value);
      for (const [field, value] of toFill) await expect(field).toHaveValue(value, { timeout: 1_000 });
    }).toPass({ timeout: 10_000 });

    await this.continueButton.click();
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
