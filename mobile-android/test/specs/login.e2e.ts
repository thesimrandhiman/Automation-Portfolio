import '../support/resetApp.js';
import { expect } from '@wdio/globals';
import CatalogScreen from '../../src/screens/CatalogScreen.js';
import MenuScreen from '../../src/screens/MenuScreen.js';
import LoginScreen from '../../src/screens/LoginScreen.js';
import { users } from '../../src/data/testData.js';

describe('Login', () => {
  beforeEach(async () => {
    await CatalogScreen.waitForLoaded();
    await MenuScreen.goToLogin();
  });

  it('standard user can log in @smoke', async () => {
    await LoginScreen.login(users.standard.username, users.standard.password);
    await CatalogScreen.waitForLoaded();
    await MenuScreen.open();
    await expect(MenuScreen.logoutItem).toBeDisplayed();
  });

  it('shows an error when username is missing @regression', async () => {
    await LoginScreen.login('', users.standard.password);
    await expect(LoginScreen.usernameError).toHaveText('Username is required');
  });

  it('shows an error when password is missing @regression', async () => {
    await LoginScreen.login(users.standard.username, '');
    await expect(LoginScreen.passwordError).toHaveText('Enter Password');
  });

  it('locked out user is blocked with a clear message @regression', async () => {
    await LoginScreen.login(users.lockedOut.username, users.lockedOut.password);
    await expect(LoginScreen.passwordError).toHaveText('Sorry this user has been locked out.');
    await expect(LoginScreen.title).toBeDisplayed();
  });

  // the app doesn't actually check the password (see README)
  it('[finding] accepts a wrong password @regression', async () => {
    await LoginScreen.login(users.standard.username, 'definitely-wrong');
    await CatalogScreen.waitForLoaded();
    await MenuScreen.open();
    await expect(MenuScreen.logoutItem).toBeDisplayed();
  });
});
