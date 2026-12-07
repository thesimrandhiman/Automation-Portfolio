import { test as setup, expect } from '@fixtures';
import { env } from '@config/env';
import { users } from '@data/users';
import { STORAGE_STATE } from '../../playwright.config';

setup('authenticate as standard user', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(users.standard, env.uiPassword);
  await expect(inventoryPage.title).toHaveText('Products');
  await page.context().storageState({ path: STORAGE_STATE });
});
