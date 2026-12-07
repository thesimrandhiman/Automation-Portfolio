# Automation-Portfolio

[![playwright-web](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/playwright.yml)
[![api-performance](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/api-performance.yml/badge.svg)](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/api-performance.yml)
[![mobile-android](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/android.yml/badge.svg)](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/android.yml)

Test automation projects I've built outside of work. Each folder is a separate project with its own
README, dependencies and CI workflow.

| Folder | What | Stack |
|---|---|---|
| [playwright-web](playwright-web) | UI, API and accessibility tests for a demo shop + REST API | Playwright, TypeScript, axe-core, zod |
| [api-performance](api-performance) | API tests and load/stress/spike tests with SLA checks | Postman/Newman, JMeter, Docker |
| [mobile-android](mobile-android) | Android end-to-end tests on emulators | Appium, WebdriverIO, TypeScript, Allure |

CI reports: https://thesimrandhiman.github.io/Automation-Portfolio/

Each workflow only runs when files in its own folder change. To run a project locally, `cd` into
its folder and follow the README there.

**Simran Singh**, QA / test automation - [LinkedIn](https://linkedin.com/in/simrandhimanqa)
