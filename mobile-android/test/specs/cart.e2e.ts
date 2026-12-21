import '../support/resetApp.js';
import { expect } from '@wdio/globals';
import CatalogScreen from '../../src/screens/CatalogScreen.js';
import ProductScreen from '../../src/screens/ProductScreen.js';
import CartScreen from '../../src/screens/CartScreen.js';
import { products } from '../../src/data/testData.js';
import { roundCents } from '../../src/utils/money.js';

describe('Cart', () => {
  beforeEach(async () => {
    await CatalogScreen.waitForLoaded();
  });

  it('adding a product updates the cart badge @smoke', async () => {
    await CatalogScreen.openProduct(products.backpack.name);
    await ProductScreen.addToCart(1);
    await expect(ProductScreen.cartBadge).toHaveText('1');
  });

  it('quantity and total are calculated correctly @regression', async () => {
    await CatalogScreen.openProduct(products.backpack.name);
    await ProductScreen.addToCart(3);
    await expect(ProductScreen.cartBadge).toHaveText('3');

    await ProductScreen.openCart();
    await expect(CartScreen.title).toBeDisplayed();
    expect(await CartScreen.getItemCount()).toBe(3);
    expect(await CartScreen.getTotal()).toBe(roundCents(products.backpack.price * 3));
  });

  it('removing the last item empties the cart @regression', async () => {
    await CatalogScreen.openProduct(products.backpack.name);
    await ProductScreen.addToCart(1);
    await ProductScreen.openCart();

    await CartScreen.removeFirstItem();
    await expect(CartScreen.emptyTitle).toBeDisplayed();
    await expect(CartScreen.goShoppingButton).toBeDisplayed();
  });
});
