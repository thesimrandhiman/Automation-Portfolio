import { APP } from '../../src/config/app.js';
import CatalogScreen from '../../src/screens/CatalogScreen.js';

// fresh app for every test. this can't be wdio's beforeTest: that one runs after the
// specs' own beforeEach, so it threw away whatever the spec had just opened
beforeEach(async () => {
  // the app sometimes hangs on the splash screen after its data is cleared and never gets out,
  // so start it again if the catalog doesn't show up
  await driver.waitUntil(
    async () => {
      await driver.execute('mobile: clearApp', { appId: APP.package });
      await driver.execute('mobile: activateApp', { appId: APP.package });
      return CatalogScreen.title.waitForDisplayed({ timeout: 20_000 });
    },
    { timeout: 90_000 },
  );
});
