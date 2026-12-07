# playwright-automation-suite

[![Playwright Tests](https://github.com/YOUR_GITHUB_USERNAME/playwright-automation-suite/actions/workflows/playwright.yml/badge.svg)](https://github.com/YOUR_GITHUB_USERNAME/playwright-automation-suite/actions/workflows/playwright.yml)

UI, API and accessibility tests written with Playwright and TypeScript. I use this repo to try out
framework patterns outside of work.

- UI tests run against [saucedemo.com](https://www.saucedemo.com) in Chromium, Firefox and WebKit
- API tests run against [restful-booker](https://restful-booker.herokuapp.com/apidoc/index.html)
- CI runs on GitHub Actions, split across 4 shards. The HTML report goes to GitHub Pages: [latest report](https://YOUR_GITHUB_USERNAME.github.io/playwright-automation-suite/)

## Running it

```bash
npm ci
npx playwright install

npm test                 # everything
npm run test:smoke       # @smoke tests only
npm run test:api         # api only
npm run test:headed      # chromium, headed
npm run report
```

## What's in here

- **UI:** login (valid, invalid, locked out, logout), sorting, cart, checkout including a check that
  the totals add up, and required fields on the checkout form
- **API:** booking CRUD, filtering, 404s, auth (no token / bad token), with response schemas checked
  using zod
- **Accessibility:** axe scans on the inventory and checkout pages, failing on critical issues only
  for now

```
src/
  pages/      page objects
  api/        BookingClient
  fixtures/   custom fixtures (page objects, api client, axe)
  schemas/    zod schemas for api responses
  data/       test data + faker builders
tests/
  setup/  ui/  api/  a11y/
```

## Notes

- The setup project logs in once and saves `storageState`. UI tests start already logged in, and
  tests that need a logged-out user override it.
- Locators use `data-test` attributes (set as `testIdAttribute`) or roles. No CSS or XPath chains.
- API tests delete whatever bookings they create. That's handled in the fixture, so it still runs
  when a test fails.
- The order totals test was flaky on WebKit at first. `allInnerTexts()` doesn't auto-wait, so it
  sometimes read an empty list. I added an assertion before the read and reran it 5x on all three
  browsers to make sure it was fixed.
- Retries are only turned on in CI.

## Bugs found

| App | Issue |
|---|---|
| saucedemo | Sorting does nothing when logged in as `problem_user`. The test is marked `test.fail()`. |
| restful-booker | `POST /auth` with a wrong password returns 200 with a "reason" body instead of 401 |
| restful-booker | `DELETE /booking/:id` returns 201 |

## TODO

- visual comparison tests (need to run them in the playwright docker image, otherwise screenshots differ between OSes)
- mobile viewport project
- slack notification when the nightly run fails
