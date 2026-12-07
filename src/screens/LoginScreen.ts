import { BaseScreen } from './BaseScreen.js';
import { byA11y, byId, byIdAndText } from '../utils/selectors.js';

class LoginScreen extends BaseScreen {
  get title() { return $(byIdAndText('loginTV', 'Login')); }
  get username() { return $(byId('nameET')); }
  get password() { return $(byId('passwordET')); }
  get loginButton() { return $(byA11y('Tap to login with given credentials')); }
  get usernameError() { return $(byId('nameErrorTV')); }
  get passwordError() { return $(byId('passwordErrorTV')); }

  async login(username: string, password: string): Promise<void> {
    await this.title.waitForDisplayed();
    if (username) await this.type(this.username, username);
    if (password) await this.type(this.password, password);
    await this.loginButton.click();
  }
}

export default new LoginScreen();
