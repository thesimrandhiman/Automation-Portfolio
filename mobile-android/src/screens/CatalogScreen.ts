import { BaseScreen } from './BaseScreen.js';
import { byA11y, byId, byIdAndText, byProductImage, scrollToText } from '../utils/selectors.js';
import { parsePrice } from '../utils/money.js';

export type SortOrder = 'nameAsc' | 'nameDesc' | 'priceAsc' | 'priceDesc';

const sortOptions: Record<SortOrder, string> = {
  nameAsc: 'Ascending order by name',
  nameDesc: 'Descending order by name',
  priceAsc: 'Ascending order by price',
  priceDesc: 'Descending order by price',
};

class CatalogScreen extends BaseScreen {
  get title() { return $(byIdAndText('productTV', 'Products')); }
  get sortButton() { return $(byA11y('Shows current sorting order and displays available sorting options')); }
  get productTitles() { return $$(byId('titleTV')); }
  get productPrices() { return $$(byId('priceTV')); }

  async waitForLoaded(): Promise<void> {
    // splash screen can take a while on the ci emulator
    await this.title.waitForDisplayed({ timeout: 60_000 });
    await this.productTitles[0].waitForDisplayed();
  }

  async sortBy(order: SortOrder): Promise<void> {
    await this.sortButton.click();
    await $(byA11y(sortOptions[order])).click();
    await this.waitForLoaded();
  }

  async visibleNames(): Promise<string[]> {
    return Promise.all(await this.productTitles.map((el) => el.getText()));
  }

  async visiblePrices(): Promise<number[]> {
    const texts = await Promise.all(await this.productPrices.map((el) => el.getText()));
    return texts.map(parsePrice);
  }

  async openProduct(name: string): Promise<void> {
    await $(scrollToText(name)).waitForDisplayed();
    await $(byProductImage(name)).click();
  }
}

export default new CatalogScreen();
