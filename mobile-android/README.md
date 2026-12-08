# mobile-android

[![Android E2E Tests](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/android.yml/badge.svg)](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/android.yml)

Appium + WebdriverIO + TS on the Sauce Labs [My Demo App](https://github.com/saucelabs/my-demo-app-android) (2.3.0).
CI runs on API 30 and 34 emulators, [allure report](https://thesimrandhiman.github.io/Automation-Portfolio/mobile-android/).

Needs node 22, java 17+, android sdk with `ANDROID_HOME` set.

```bash
npm ci
npm run app:download     # gets the apk, checks sha256
npm run appium:driver    # first time only
npm test                 # with an emulator running
npm run report
```

Tests: login (valid + the error cases), catalog sorting and details, cart totals, checkout.

Locators are mostly accessibility ids, taken from the app source on github. App data is cleared
before each test. Keyboard gets hidden after typing since it covers the checkout buttons.

Bugs:
- any password works on login, only empty fields are checked
- `visual@example.com` user gets random prices
- layout says "Password is required" but the app shows "Enter Password"

todo: ios, real devices, visual check on product images
