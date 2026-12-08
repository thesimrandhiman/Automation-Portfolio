# playwright-web

[![Playwright Tests](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/playwright.yml)

Playwright + TypeScript. UI tests on [saucedemo](https://www.saucedemo.com) (chromium, firefox, webkit),
API tests on [restful-booker](https://restful-booker.herokuapp.com/apidoc/index.html), and some axe
checks. CI runs in 4 shards, report is [here](https://thesimrandhiman.github.io/Automation-Portfolio/playwright-web/).

```bash
npm ci
npx playwright install
npm test
```

Other scripts: `test:smoke`, `test:api`, `test:headed`, `report`.

Covered so far: login, sorting, cart, checkout (incl. totals adding up), booking CRUD + auth on the
api side with zod schemas, a11y scans on inventory and checkout (only fails on critical for now).

Login happens once in a setup project and gets reused via storageState. API tests clean up the
bookings they create from the fixture so it still happens if the test fails.

Webkit was flaky on the checkout form - sometimes the first field got wiped right after the page
opened. `CheckoutPage.fillCustomer` now refills a field if the value didn't stick.

Bugs I found along the way:
- saucedemo `problem_user` - sorting doesn't do anything (test is marked `test.fail()`)
- restful-booker `POST /auth` with a wrong password gives 200 instead of 401
- restful-booker `DELETE /booking/:id` gives 201

todo: visual tests (in the docker image so screenshots match), mobile viewport, slack alert on nightly fail
