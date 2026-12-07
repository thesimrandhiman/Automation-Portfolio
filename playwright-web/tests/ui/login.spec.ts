import { test, expect } from '@fixtures';
import { env } from '@config/env';
import { users } from '@data/users';

// these need to start logged out
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and reach the inventory', { tag: '@smoke' }, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(users.standard);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked out user sees a clear error', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login(users.lockedOut);
    await expect(loginPage.error).toHaveText(/Sorry, this user has been locked out/);
  });

  const invalidCases = [
    { name: 'empty username', username: '', password: env.uiPassword, error: 'Username is required' },
    { name: 'empty password', username: users.standard, password: '', error: 'Password is required' },
    { name: 'wrong password', username: users.standard, password: 'wrong', error: 'do not match any user' },
    { name: 'unknown user', username: 'nobody', password: env.uiPassword, error: 'do not match any user' },
  ];

  for (const c of invalidCases) {
    test(`rejects ${c.name}`, { tag: '@regression' }, async ({ page, loginPage }) => {
      await loginPage.login(c.username, c.password);
      await expect(loginPage.error).toContainText(c.error);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }

  test('protected pages redirect to login when logged out', { tag: '@regression' }, async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in");
  });

  test('user can log out', { tag: '@smoke' }, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(users.standard);
    await inventoryPage.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await page.goBack();
    await expect(loginPage.error).toBeVisible();
  });
});
