# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui/inventory.spec.ts >> Known defects (problem_user) >> sorting by price is broken for problem_user
- Location: tests/ui/inventory.spec.ts:65:3

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('inventory-item-price')
Timeout: 7000ms
- Expected  - 3
+ Received  + 3

  Array [
-   "$7.99",
+   "$29.99",
    "$9.99",
-   "$15.99",
    "$15.99",
-   "$29.99",
    "$49.99",
+   "$7.99",
+   "$15.99",
  ]

Call log:
  - Expect "toHaveText" getByTestId('inventory-item-price') with timeout 7000ms
  - waiting for getByTestId('inventory-item-price')
    18 × locator resolved to 6 elements

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e4]:
    - banner [ref=e5]:
      - generic [ref=e6]:
        - generic [ref=e7]:
          - button "Open Menu" [ref=e8] [cursor=pointer]
          - img "Open Menu" [ref=e9]
        - generic [ref=e10]: Swag Labs
        - button "Cart, empty" [ref=e13]
      - generic [ref=e14]:
        - generic [ref=e15]: Products
        - generic [ref=e17] [cursor=pointer]:
          - generic [ref=e18]: Name (A to Z)
          - combobox "Sort products" [ref=e19]:
            - option "Name (A to Z)" [selected]
            - option "Name (Z to A)"
            - option "Price (low to high)"
            - option "Price (high to low)"
    - main [ref=e20]:
      - generic [ref=e23]:
        - generic [ref=e24]:
          - button "View details for Sauce Labs Backpack" [ref=e26]:
            - img "Sauce Labs Backpack" [ref=e27]
          - generic [ref=e28]:
            - generic [ref=e29]:
              - button "View details for Sauce Labs Backpack" [ref=e30]:
                - generic [ref=e31]: Sauce Labs Backpack
              - generic [ref=e32]: carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection.
            - generic [ref=e33]:
              - generic [ref=e34]: $29.99
              - button "Add to cart" [ref=e35] [cursor=pointer]
        - generic [ref=e36]:
          - button "View details for Sauce Labs Bike Light" [ref=e38]:
            - img "Sauce Labs Bike Light" [ref=e39]
          - generic [ref=e40]:
            - generic [ref=e41]:
              - button "View details for Sauce Labs Bike Light" [ref=e42]:
                - generic [ref=e43]: Sauce Labs Bike Light
              - generic [ref=e44]: A red light isn't the desired state in testing but it sure helps when riding your bike at night. Water-resistant with 3 lighting modes, 1 AAA battery included.
            - generic [ref=e45]:
              - generic [ref=e46]: $9.99
              - button "Add to cart" [ref=e47] [cursor=pointer]
        - generic [ref=e48]:
          - button "View details for Sauce Labs Bolt T-Shirt" [ref=e50]:
            - img "Sauce Labs Bolt T-Shirt" [ref=e51]
          - generic [ref=e52]:
            - generic [ref=e53]:
              - button "View details for Sauce Labs Bolt T-Shirt" [ref=e54]:
                - generic [ref=e55]: Sauce Labs Bolt T-Shirt
              - generic [ref=e56]: Get your testing superhero on with the Sauce Labs bolt T-shirt. From American Apparel, 100% ringspun combed cotton, heather gray with red bolt.
            - generic [ref=e57]:
              - generic [ref=e58]: $15.99
              - button "Add to cart" [ref=e59] [cursor=pointer]
        - generic [ref=e60]:
          - button "View details for Sauce Labs Fleece Jacket" [ref=e62]:
            - img "Sauce Labs Fleece Jacket" [ref=e63]
          - generic [ref=e64]:
            - generic [ref=e65]:
              - button "View details for Sauce Labs Fleece Jacket" [ref=e66]:
                - generic [ref=e67]: Sauce Labs Fleece Jacket
              - generic [ref=e68]: It's not every day that you come across a midweight quarter-zip fleece jacket capable of handling everything from a relaxing day outdoors to a busy day at the office.
            - generic [ref=e69]:
              - generic [ref=e70]: $49.99
              - button "Add to cart" [ref=e71] [cursor=pointer]
        - generic [ref=e72]:
          - button "View details for Sauce Labs Onesie" [ref=e74]:
            - img "Sauce Labs Onesie" [ref=e75]
          - generic [ref=e76]:
            - generic [ref=e77]:
              - button "View details for Sauce Labs Onesie" [ref=e78]:
                - generic [ref=e79]: Sauce Labs Onesie
              - generic [ref=e80]: Rib snap infant onesie for the junior automation engineer in development. Reinforced 3-snap bottom closure, two-needle hemmed sleeved and bottom won't unravel.
            - generic [ref=e81]:
              - generic [ref=e82]: $7.99
              - button "Add to cart" [ref=e83] [cursor=pointer]
        - generic [ref=e84]:
          - button "View details for Test.allTheThings() T-Shirt (Red)" [ref=e86]:
            - img "Test.allTheThings() T-Shirt (Red)" [ref=e87]
          - generic [ref=e88]:
            - generic [ref=e89]:
              - button "View details for Test.allTheThings() T-Shirt (Red)" [ref=e90]:
                - generic [ref=e91]: Test.allTheThings() T-Shirt (Red)
              - generic [ref=e92]: This classic Sauce Labs t-shirt is perfect to wear when cozying up to your keyboard to automate a few tests. Super-soft and comfy ringspun combed cotton.
            - generic [ref=e93]:
              - generic [ref=e94]: $15.99
              - button "Add to cart" [ref=e95] [cursor=pointer]
  - contentinfo [ref=e96]:
    - list [ref=e97]:
      - listitem [ref=e98]:
        - link "X" [ref=e99]:
          - /url: https://x.com/saucelabs
      - listitem [ref=e100]:
        - link "Facebook" [ref=e101]:
          - /url: https://www.facebook.com/saucelabs
      - listitem [ref=e102]:
        - link "LinkedIn" [ref=e103]:
          - /url: https://www.linkedin.com/company/sauce-labs/
    - generic [ref=e104]: © 2026 Sauce Labs. All Rights Reserved. Terms of Service | Privacy Policy
```

# Test source

```ts
  1  | import { test, expect } from '@fixtures';
  2  | import { products, users } from '@data/users';
  3  | import { type SortOption } from '@pages/InventoryPage';
  4  | import { parseAmount } from '@utils/money';
  5  | 
  6  | const byName = (a: string, b: string): number => a.localeCompare(b);
  7  | const byPrice = (a: string, b: string): number => parseAmount(a) - parseAmount(b);
  8  | 
  9  | interface SortCase {
  10 |   option: SortOption;
  11 |   label: string;
  12 |   column: 'itemNames' | 'itemPrices';
  13 |   compare: (a: string, b: string) => number;
  14 | }
  15 | 
  16 | const sortCases: SortCase[] = [
  17 |   { option: 'az', label: 'name A to Z', column: 'itemNames', compare: byName },
  18 |   { option: 'za', label: 'name Z to A', column: 'itemNames', compare: (a, b) => byName(b, a) },
  19 |   { option: 'lohi', label: 'price low to high', column: 'itemPrices', compare: byPrice },
  20 |   { option: 'hilo', label: 'price high to low', column: 'itemPrices', compare: (a, b) => byPrice(b, a) },
  21 | ];
  22 | 
  23 | test.describe('Inventory', () => {
  24 |   test.beforeEach(async ({ inventoryPage }) => {
  25 |     await inventoryPage.goto();
  26 |   });
  27 | 
  28 |   for (const c of sortCases) {
  29 |     test(`sorts by ${c.label}`, { tag: '@regression' }, async ({ inventoryPage }) => {
  30 |       const column = inventoryPage[c.column];
  31 |       const expected = await inventoryPage.expectedOrder(column, c.compare);
  32 |       await inventoryPage.sortBy(c.option);
  33 |       await expect(column).toHaveText(expected);
  34 |     });
  35 |   }
  36 | 
  37 |   test('add and remove items updates the cart badge', { tag: '@smoke' }, async ({ inventoryPage }) => {
  38 |     await inventoryPage.addToCart(products.backpack, products.bikeLight);
  39 |     await expect(inventoryPage.cartBadge).toHaveText('2');
  40 | 
  41 |     await inventoryPage.removeFromCart(products.backpack);
  42 |     await expect(inventoryPage.cartBadge).toHaveText('1');
  43 | 
  44 |     await inventoryPage.removeFromCart(products.bikeLight);
  45 |     await expect(inventoryPage.cartBadge).toBeHidden();
  46 |   });
  47 | 
  48 |   test('every product shows a name, price and image', { tag: '@regression' }, async ({ inventoryPage }) => {
  49 |     // all() doesn't wait - an empty list would pass otherwise
  50 |     await expect(inventoryPage.items).toHaveCount(Object.keys(products).length);
  51 | 
  52 |     for (const item of await inventoryPage.items.all()) {
  53 |       await expect(item.getByTestId('inventory-item-name')).not.toBeEmpty();
  54 |       await expect(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
  55 |       await expect(item.getByRole('img')).toBeVisible();
  56 |     }
  57 |   });
  58 | });
  59 | 
  60 | test.describe('Known defects (problem_user)', () => {
  61 |   test.use({ storageState: { cookies: [], origins: [] } });
  62 | 
  63 |   // known bug - sorting does nothing for problem_user.
  64 |   // marked test.fail so it goes red once it's fixed
  65 |   test('sorting by price is broken for problem_user', { tag: '@regression' }, async ({ loginPage, inventoryPage }) => {
  66 |     test.fail(true, 'Known defect: sort has no effect for problem_user');
  67 |     await loginPage.goto();
  68 |     await loginPage.login(users.problem);
  69 |     const expected = await inventoryPage.expectedOrder(inventoryPage.itemPrices, byPrice);
  70 |     await inventoryPage.sortBy('lohi');
> 71 |     await expect(inventoryPage.itemPrices).toHaveText(expected);
     |                                            ^ Error: expect(locator).toHaveText(expected) failed
  72 |   });
  73 | });
  74 | 
```