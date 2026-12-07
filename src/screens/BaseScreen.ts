import { byA11y, byId } from '../utils/selectors.js';

export abstract class BaseScreen {
  get menuButton() { return $(byA11y('View menu')); }
  get cartButton() { return $(byA11y('View cart')); }
  get cartBadge() { return $(byId('cartTV')); }

  async openCart(): Promise<void> {
    await this.cartButton.click();
  }

  // hide the keyboard after typing, otherwise it covers the buttons
  protected async type(field: ChainablePromiseElement, value: string): Promise<void> {
    await field.waitForDisplayed();
    await field.setValue(value);
    await hideKeyboard();
  }
}

type ChainablePromiseElement = ReturnType<typeof $>;

export async function hideKeyboard(): Promise<void> {
  if (await driver.isKeyboardShown()) await driver.hideKeyboard();
}
