import { test } from '@fixtures';
import { products } from '@data/users';

// only failing on critical issues for now - the site has a few minor ones already.
// full axe output is attached to the report.
test.describe('Accessibility', () => {
  test('inventory page has no critical WCAG violations', { tag: '@regression' }, async ({ inventoryPage, expectNoCriticalA11yViolations }) => {
    await inventoryPage.goto();
    await expectNoCriticalA11yViolations();
  });

  test('checkout form has no critical WCAG violations', { tag: '@regression' }, async ({ inventoryPage, expectNoCriticalA11yViolations }) => {
    await inventoryPage.startCheckout(products.backpack);
    await expectNoCriticalA11yViolations();
  });
});
