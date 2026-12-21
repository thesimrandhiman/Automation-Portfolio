import '../support/resetApp.js';
import { expect } from '@wdio/globals';
import CatalogScreen from '../../src/screens/CatalogScreen.js';
import ProductScreen from '../../src/screens/ProductScreen.js';
import CartScreen from '../../src/screens/CartScreen.js';
import LoginScreen from '../../src/screens/LoginScreen.js';
import CheckoutScreen from '../../src/screens/CheckoutScreen.js';
import { buildAddress, buildCard, products, users } from '../../src/data/testData.js';

async function startCheckout(): Promise<void> {
  await CatalogScreen.waitForLoaded();
  await CatalogScreen.openProduct(products.backpack.name);
  await ProductScreen.addToCart(1);
  await ProductScreen.openCart();
  await CartScreen.proceedToCheckout();
  // not logged in yet so it goes to login first
  await LoginScreen.login(users.standard.username, users.standard.password);
}

describe('Checkout', () => {
  it('logged-out user can buy a product end to end @smoke', async () => {
    await startCheckout();
    await CheckoutScreen.fillShipping(buildAddress());
    await CheckoutScreen.fillPayment(buildCard());
    await CheckoutScreen.placeOrder();
    await expect(CheckoutScreen.completeTitle).toBeDisplayed();
  });

  it('shipping form validates required fields @regression', async () => {
    await startCheckout();
    await CheckoutScreen.fillShipping({}); // submit empty form

    await expect(CheckoutScreen.fullNameError).toHaveText('Please provide your full name.');
    await expect(CheckoutScreen.address1Error).toHaveText('Please provide your address.');
    await expect(CheckoutScreen.cityError).toHaveText('Please provide your city.');
    await expect(CheckoutScreen.paymentTitle).not.toBeDisplayed();
  });
});
