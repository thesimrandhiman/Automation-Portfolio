import { BaseScreen } from './BaseScreen.js';
import { byA11y, byId } from '../utils/selectors.js';
import { parsePrice } from '../utils/money.js';

class ProductScreen extends BaseScreen {
  get name() { return $(byId('productTV')); }
  get price() { return $(byId('priceTV')); }
  get quantity() { return $(byId('noTV')); }
  get increaseButton() { return $(byA11y('Increase item quantity')); }
  get decreaseButton() { return $(byA11y('Decrease item quantity')); }
  get addToCartButton() { return $(byA11y('Tap to add product to cart')); }

  async getPrice(): Promise<number> {
    return parsePrice(await this.price.getText());
  }

  async setQuantity(qty: number): Promise<void> {
    await this.name.waitForDisplayed();
    await this.scrollTo('noTV');
    for (let current = Number(await this.quantity.getText()); current < qty; current++) {
      await this.increaseButton.click();
    }
  }

  async addToCart(qty = 1): Promise<void> {
    await this.setQuantity(qty);
    await this.scrollTo('cartBt');
    await this.addToCartButton.click();
  }
}

export default new ProductScreen();
