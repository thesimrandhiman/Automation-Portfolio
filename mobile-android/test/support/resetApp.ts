import { APP } from '../../src/config/app.js';

// fresh app for every test. this can't be wdio's beforeTest: that one runs after the
// specs' own beforeEach, so it threw away whatever the spec had just opened
beforeEach(async () => {
  await driver.execute('mobile: clearApp', { appId: APP.package });
  await driver.execute('mobile: activateApp', { appId: APP.package });
});
