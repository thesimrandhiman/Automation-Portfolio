import { BaseScreen } from './BaseScreen.js';
import { byA11y, byId, byIdAndText } from '../utils/selectors.js';
import { type PaymentCard, type ShippingAddress } from '../data/testData.js';
import { parsePrice } from '../utils/money.js';

class CheckoutScreen extends BaseScreen {
  // shipping
  get toPaymentButton() { return $(byA11y('Saves user info for checkout')); }
  get fullNameError() { return $(byId('fullNameErrorTV')); }
  get address1Error() { return $(byId('address1ErrorTV')); }
  get cityError() { return $(byId('cityErrorTV')); }
  get zipError() { return $(byId('zipErrorTV')); }
  get countryError() { return $(byId('countryErrorTV')); }

  // payment
  get paymentTitle() { return $(byIdAndText('enterPaymentMethodTV', 'Enter a payment method')); }
  get reviewOrderButton() { return $(byA11y('Saves payment info and launches screen to review checkout data')); }

  // review
  get placeOrderButton() { return $(byA11y('Completes the process of checkout')); }
  get reviewTotal() { return $(byId('totalAmountTV')); }

  // done
  get completeTitle() { return $(byIdAndText('completeTV', 'Checkout Complete')); }
  get continueShoppingButton() { return $(byA11y('Tap to open catalog')); }

  // the forms can be longer than the screen
  private async fill(id: string, value: string): Promise<void> {
    await this.scrollTo(id);
    await this.type($(byId(id)), value);
  }

  async fillShipping(a: Partial<ShippingAddress>): Promise<void> {
    const fields: [keyof ShippingAddress, string][] = [
      ['fullName', 'fullNameET'], ['address1', 'address1ET'], ['address2', 'address2ET'],
      ['city', 'cityET'], ['state', 'stateET'], ['zip', 'zipET'], ['country', 'countryET'],
    ];
    for (const [key, id] of fields) {
      const value = a[key];
      if (value) await this.fill(id, value);
    }
    await this.toPaymentButton.click();
  }

  async fillPayment(card: PaymentCard): Promise<void> {
    await this.paymentTitle.waitForDisplayed();
    await this.fill('nameET', card.name);
    await this.fill('cardNumberET', card.number);
    await this.fill('expirationDateET', card.expiry);
    await this.fill('securityCodeET', card.cvv);
    await this.reviewOrderButton.click();
  }

  async getReviewTotal(): Promise<number> {
    return parsePrice(await this.reviewTotal.getText());
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }
}

export default new CheckoutScreen();
