import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

export const STORAGE_STATE = '.auth/standard_user.json';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: env.isCI
    ? [['blob'], ['github'], ['list']]
    : [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: env.uiBaseUrl,
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // log in once and reuse the session
    { name: 'setup', testMatch: /.*\.setup\.ts/ },

    ...(['chromium', 'firefox', 'webkit'] as const).map((browser) => ({
      name: browser,
      testMatch: /(ui|a11y)\/.*\.spec\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices[
          browser === 'chromium' ? 'Desktop Chrome' : browser === 'firefox' ? 'Desktop Firefox' : 'Desktop Safari'
        ],
        storageState: STORAGE_STATE,
      },
    })),

    {
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
      use: {
        baseURL: env.apiBaseUrl,
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
