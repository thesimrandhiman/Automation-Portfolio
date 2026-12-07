import { BaseScreen } from './BaseScreen.js';
import { byA11y } from '../utils/selectors.js';

class MenuScreen extends BaseScreen {
  get loginItem() { return $(byA11y('Login Menu Item')); }
  get logoutItem() { return $(byA11y('Logout Menu Item')); }

  async open(): Promise<void> {
    await this.menuButton.click();
  }

  async goToLogin(): Promise<void> {
    await this.open();
    await this.loginItem.click();
  }
}

export default new MenuScreen();
