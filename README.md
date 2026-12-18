# OrangeHRM Playwright QA Automation

A Playwright and TypeScript portfolio project for the public OrangeHRM demo. It covers authentication, employee search, leave filters, recruitment lists, and admin workflows using the shared demo account. Business-record scenarios use existing data and leave those records unchanged.

## Coverage

| Suite | Cases | What it verifies |
| --- | ---: | --- |
| UI | 24 | Authentication, PIM employee search and details, Leave date filters, Recruitment lists, and Admin filters and form cancellation. |
| API | 3 | The PIM employee list response, exact employee ID filtering, and empty results. |
| E2E | 1 | A system user in Admin resolves to the same employee record in PIM. |

The project uses Page Objects for UI interactions, a PIM API client, and Playwright fixtures for authenticated requests. [Coverage matrix and test design](docs/testing/test-strategy.md#risk-and-coverage-matrix)

## Run the smoke test

Install Git and Node.js 24. The following commands use PowerShell and the public demo settings included in the repository.

```powershell
git clone https://github.com/yaelmuzquiz/orangehrm-playwright-framework.git
cd orangehrm-playwright-framework
npm.cmd ci
npx.cmd playwright install chromium
Copy-Item .env.example .env
npm.cmd run test:smoke -- --project=chromium --workers=1
```

Run the full Chromium regression with `npm.cmd test -- --project=chromium --workers=1`. Open the local HTML report with `npm.cmd run report`. [Setup and commands for each suite](docs/onboarding/getting-started.md#run-the-test-suites)

## GitHub Actions

Pull requests and pushes to `main` run TypeScript and lint checks. The weekday schedule runs the Chromium smoke. From **Actions → Playwright → Run workflow**, select `smoke` for the login check or `regression` for all three suites. Download the HTML report from **Artifacts** within seven days of the run.

The verified `main` run passed **28 of 28** regression cases in Chromium. [Regression run](https://github.com/yaelmuzquiz/orangehrm-playwright-framework/actions/runs/50071200960) · [Smoke run](https://github.com/yaelmuzquiz/orangehrm-playwright-framework/actions/runs/50071196517) · [Workflow](.github/workflows/playwright.yml)
