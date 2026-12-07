import { test, expect } from '@fixtures';
import { products } from '@data/users';

// only failing on critical issues for now - the site has a few minor ones already.
// full axe output is attached to the report.
test.describe('Accessibility', () => {
  test('inventory page has no critical WCAG violations @regression', async ({ inventoryPage, makeAxeBuilder }, testInfo) => {
    await inventoryPage.goto();
    const results = await makeAxeBuilder().analyze();
    await testInfo.attach('axe-results', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });

    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test('checkout form has no critical WCAG violations @regression', async ({ inventoryPage, cartPage, makeAxeBuilder }, testInfo) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();

    const results = await makeAxeBuilder().analyze();
    await testInfo.attach('axe-results', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });

    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
