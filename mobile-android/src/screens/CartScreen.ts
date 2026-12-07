import { BaseScreen } from './BaseScreen.js';
import { byA11y, byId, byIdAndText } from '../utils/selectors.js';
import { parsePrice } from '../utils/money.js';

class CartScreen extends BaseScreen {
  get title() { return $(byIdAndText('productTV', 'My Cart')); }
  get itemNames() { return $$(byId('titleTV')); }
  get itemCount() { return $(byId('itemsTV')); }
  get totalPrice() { return $(byId('totalPriceTV')); }
  get removeButtons() { return $$(byA11y('Removes product from cart')); }
  get checkoutButton() { return $(byA11y('Confirms products for checkout')); }
  get emptyTitle() { return $(byIdAndText('noItemTitleTV', 'No Items')); }
  get goShoppingButton() { return $(byId('shoppingBt')); }

  async getTotal(): Promise<number> {
    return parsePrice(await this.totalPrice.getText());
  }

  // "3 Items" -> 3
  async getItemCount(): Promise<number> {
    return parseInt(await this.itemCount.getText(), 10);
  }

  async removeFirstItem(): Promise<void> {
    await this.removeButtons[0].click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}

export default new CartScreen();
