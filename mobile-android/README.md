# mobile-automation-suite

[![Android E2E Tests](https://github.com/YOUR_GITHUB_USERNAME/mobile-automation-suite/actions/workflows/android.yml/badge.svg)](https://github.com/YOUR_GITHUB_USERNAME/mobile-automation-suite/actions/workflows/android.yml)

Android end-to-end tests with Appium, WebdriverIO and TypeScript, run against the Sauce Labs
[My Demo App](https://github.com/saucelabs/my-demo-app-android) (v2.3.0).

CI runs the suite on two emulators (API 30 and API 34) and publishes an Allure report:
[latest report](https://YOUR_GITHUB_USERNAME.github.io/mobile-automation-suite/)

## Setup

You need Node 22, Java 17+, and Android Studio (for the SDK and an emulator), with `ANDROID_HOME`
set.

```bash
npm ci
npm run app:download      # downloads the apk and checks the sha256
npm run appium:driver     # uiautomator2 driver, one time

# start an emulator, then
npm test
npm run test:smoke
npm run report            # allure
```

## Tests

- **login:** valid login, missing username, missing password, locked-out user
- **catalog:** sorting by name and price, product details match the list
- **cart:** badge count, quantity × price = total, removing the last item
- **checkout:** full purchase starting logged out, and required fields on the address form

## Notes

- I took the locators from the app's layout XML and strings.xml on GitHub, mostly accessibility
  ids, with resource ids where there's no content description. No XPath.
- `beforeTest` clears the app data and relaunches the app, so tests don't depend on each other.
- After typing, the keyboard gets hidden. Otherwise it covers the buttons on the checkout screens.
- The APK version is pinned in `src/config/app.ts` together with its sha256.

## Bugs found

| Where | Issue |
|---|---|
| Login | Any password works. Only empty fields are checked (`LoginFragment.loginWithEmail`). |
| Catalog | Logging in as `visual@example.com` randomizes all the prices |
| Login | The layout says "Password is required", but the app shows "Enter Password" |

## TODO

- iOS version of the same tests
- run on real devices (browserstack / sauce labs)
- visual check for the catalog images
