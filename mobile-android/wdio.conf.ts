import { resolve } from 'node:path';
import { APP } from './src/config/app.js';

const isCI = !!process.env.CI;

export const config: WebdriverIO.Config = {
  runner: 'local',
  tsConfigPath: './tsconfig.json',
  port: 4723,
  specs: ['./test/specs/**/*.e2e.ts'],
  maxInstances: 1,
  // android doesn't need a display. on ubuntu 26.04 xvfb-run also closes fd 3, which node uses
  // to talk to the workers, so they all crash with "write EINVAL"
  autoXvfb: false,

  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.DEVICE_NAME ?? 'Android Emulator',
      ...(process.env.PLATFORM_VERSION ? { 'appium:platformVersion': process.env.PLATFORM_VERSION } : {}),
      'appium:app': resolve('apps', APP.fileName),
      'appium:appWaitActivity': '*',
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 240,
      'appium:uiautomator2ServerInstallTimeout': 120_000,
      'appium:adbExecTimeout': 120_000,
    },
  ],

  logLevel: 'warn',
  bail: 0,
  waitforTimeout: 15_000,
  connectionRetryTimeout: 240_000,
  connectionRetryCount: 2,

  services: [['appium', { logPath: './logs', args: { address: '127.0.0.1' } }]],

  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: 180_000,
    retries: isCI ? 1 : 0,
  },

  reporters: [
    'spec',
    ['allure', { outputDir: 'reports/allure-results', disableWebdriverStepsReporting: true }],
  ],

  // fresh app for every test
  beforeTest: async () => {
    await driver.execute('mobile: clearApp', { appId: APP.package });
    await driver.execute('mobile: activateApp', { appId: APP.package });
  },

  // screenshot ends up in the allure report
  afterTest: async (_test, _context, { passed }) => {
    if (!passed) await driver.takeScreenshot();
  },
};
