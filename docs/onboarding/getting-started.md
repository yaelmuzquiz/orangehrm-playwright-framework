# Getting Started with OrangeHRM QA Automation

## Project Purpose
This repository contains a professional QA Automation framework for the OrangeHRM Demo Web Application, built with Playwright and TypeScript. The framework is designed as a portfolio showcase demonstrating enterprise-grade test automation practices suitable for Senior QA Automation Engineer roles.

## Run the Test Suites

Use Node.js 24, npm, Git, and network access to the public OrangeHRM demo. GitHub Actions uses Node.js 24. Playwright and TypeScript versions come from the repository lockfile.

From the repository root in PowerShell, install the locked dependencies and Chromium. If you already have a local `.env`, review the target before replacing its settings. For a fresh copy, use the demo settings from `.env.example`.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
Copy-Item .env.example .env
```

| What to run | PowerShell command |
|---|---|
| Login smoke | `npm.cmd run test:smoke -- --project=chromium --workers=1` |
| UI regression | `npm.cmd run test:ui -- --project=chromium --workers=1` |
| PIM API suite | `npx.cmd playwright test tests/api --project=chromium --workers=1` |
| Admin-to-PIM E2E | `npx.cmd playwright test tests/e2e --project=chromium --workers=1` |
| Full Chromium regression | `npm.cmd test -- --project=chromium --workers=1` |
| TypeScript and lint | `npm.cmd run typecheck` followed by `npm.cmd run lint` |
| Open the last HTML report | `npm.cmd run report` |

The baseline contains 24 UI, three API, and one E2E case. The suites use the public Admin account and existing records. The PIM empty-result tests accept `ORANGEHRM_PIM_UNUSED_EMPLOYEE_ID` if the default ID is used by a record in the current demo dataset. See the [test strategy](../testing/test-strategy.md) for the coverage matrix and evidence.

### GitHub Actions

The `Playwright` workflow runs TypeScript and lint on pull requests and pushes to `main`. Scheduled runs execute the Chromium login smoke. In **Actions → Playwright → Run workflow**, choose `smoke` for login or `regression` for the full UI, API, and E2E suite. The default is `smoke`. Download `playwright-demo-report` for smoke or `playwright-demo-regression-report` for regression. Reports expire after seven days. See the [workflow](../../.github/workflows/playwright.yml).

## Original Development Setup

These versions record the initial development setup.

### Development Environment
- **Node.js** v20.17.0
- **npm** 11.11.1
- **Git** 2.49.0.windows.1
- **Visual Studio Code** 1.120.0

### Testing Framework & Tools
- **Playwright** 1.60.0 with TypeScript (configured via `package.json`)
- **OpenCode** 1.15.9 (CLI tool for AI-assisted automation)
- **GitHub Copilot provider** (connected in OpenCode configuration)
- **Claude Haiku 4.5** (currently available through GitHub Copilot)
- **Playwright MCP** (Model Context Protocol, configured via `opencode.json`)

### Infrastructure & Collaboration
- **GitHub repository** (public or private)
- **Pull Request workflow** (for feature branches and code review)

## Initial Setup Workflow (Already Completed)
This section documents the setup that has already been completed for this repository:

1. **Create the Playwright TypeScript project**
   - Initialized with `npm init playwright@latest` and installed `@playwright/test` and `@types/node`

2. **Initialize Git and rename branch**
   - Configured local Git repository
   - Renamed default branch to `main`

3. **Validate Playwright starter tests**
   - Confirmed browser automation capabilities with example test

4. **Install OpenCode**
   - OpenCode CLI installed and available globally

5. **Open OpenCode from repository root**
   - Validated that OpenCode launches with project context

6. **Connect GitHub Copilot**
   - GitHub Copilot provider authenticated in OpenCode
   - Model selection available (Claude Haiku 4.5, GPT-5 mini, GPT-4.1)

7. **Configure Playwright MCP**
   - `opencode.json` configured with Playwright MCP command: `["npx", "@playwright/mcp@latest"]`
   - Enabled and validated for browser automation

8. **Validate browser navigation**
   - Successfully navigated to OrangeHRM login page using Playwright MCP
   - Confirmed UI elements are accessible and inspectable

9. **Publish to GitHub**
   - Repository pushed to GitHub with main branch and feature branches

10. **Establish Pull Request workflow**
    - Feature branches created and merged via Pull Requests
    - Commit history preserved and traceable

## Operational Notes

### OpenCode Interactive Terminal
- OpenCode runs as an interactive terminal UI
- System commands can be executed inside OpenCode by prefixing them with `!`
- Example: `! npm install` or `! git status`

### Repository Context
- OpenCode **must be opened from the repository root** (`C:\dev\orangehrm-playwright-framework` or equivalent)
- Working directory context is automatically set to the repository root

### Placeholder Replacement
- Some command examples may contain placeholders like `TU_USUARIO` or `YOUR_GITHUB_USERNAME`
- Always replace placeholders with your actual values before executing commands

### Local Artifacts
- The `.playwright-mcp/` directory contains temporary artifacts from Playwright MCP runs
- This directory is intentionally excluded from Git (see `.gitignore`)
- Do not commit or track files in this directory

### Playwright MCP Configuration Note
- The Playwright MCP setup initially created an incomplete command: `npx` (without the package argument)
- The working configuration requires the full command array: `["npx", "@playwright/mcp@latest"]`
- If you reconfigure Playwright MCP interactively, ensure this full command structure is preserved
