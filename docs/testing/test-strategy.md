# QA Automation Test Strategy

## Testing Objectives
This framework aims to achieve the following objectives:
- **Reliability**: Establish a stable, maintainable automated testing approach suitable for continuous integration
- **Coverage**: Provide progressive test coverage across UI interactions, API functionality, and end-to-end business workflows
- **Maintainability**: Implement industry best practices (Page Object Model, fixtures, abstraction layers) to ensure long-term code quality
- **Documentation**: Create a reusable reference implementation for senior-level QA automation practices
- **Scalability**: Design the framework to easily accommodate new test cases and modules as the product evolves

## Planned Test Suites

### 1. Smoke Tests
- **Purpose**: Quick validation of critical paths and system availability
- **Scope**: Login, basic navigation, key module accessibility
- **Execution**: Fast, minimal setup, suitable for pre-release gates
- **Examples**: User login, dashboard load, navigation to main modules

### 2. Functional UI Tests
- **Purpose**: Comprehensive validation of user-facing features and workflows
- **Scope**: CRUD operations, form submissions, user interactions within each module
- **Execution**: Moderate duration, detailed validations, suitable for regression testing
- **Examples**: Employee data creation/update, leave request submission, recruitment workflow

### 3. API Tests
- **Purpose**: Validate backend functionality and data integrity independent of UI
- **Scope**: API endpoint behavior, data persistence, error handling
- **Execution**: Fast, isolated, suitable for CI/CD integration
- **Examples**: REST endpoint responses, payload validation, state verification

### 4. End-to-End (E2E) Tests
- **Purpose**: Validate complete business workflows across multiple modules
- **Scope**: Multi-step user journeys spanning UI and API interactions
- **Execution**: Comprehensive, longer duration, suitable for quality gates
- **Examples**: Employee onboarding workflow, leave request approval chain, recruitment pipeline

## Testing Principles

### Page Object Model (POM)
- Each page/modal is represented as a dedicated class
- Locators are centralized and reusable
- Methods abstract user interactions and validations
- Enables maintainability and reduces duplication

### API Clients
- Dedicated client classes for API interactions
- Encapsulate HTTP request/response logic
- Support fixtures for test data creation and cleanup
- Maintain separation from UI test logic

### Fixtures and Test Data
- Use Playwright fixtures for setup and teardown
- Manage test data through environment variables or configuration files
- Never hardcode credentials or sensitive information in source code
- Implement data cleanup to ensure test independence

### Assertions
- Assert only what is necessary to validate test objectives
- Use semantic assertions that clearly document expected behavior
- Combine multiple related assertions when validating complex state
- Avoid over-assertion that increases maintenance burden

### Traces, Screenshots, and Reporting
- Retain traces, screenshots, and videos for failed runs in CI.
- Use the HTML report to review failures and attachments.

### CI/CD Integration
- Tests execute in parallel when possible (configured by browser and test suite)
- Retries configured for CI environments to reduce flakiness
- Results published to HTML reports and CI dashboards
- Performance metrics and trend tracking included

#### Manual Chromium Regression Batch

Manual workflow runs accept a `suite` choice with `smoke` as the default and `regression` as the full run. The weekday schedule runs smoke. Pull requests and pushes to `main` retain TypeScript and lint checks. The demo job uses Ubuntu 24.04 with one Chromium worker and the existing demo environment setup.

| Trigger and selection | Expected behavior |
|---|---|
| Pull request or push to `main` | TypeScript and lint run. |
| Schedule or manual `smoke` | The single login smoke runs against the demo. |
| Manual `regression` | All 28 cases run in Chromium. The UI, API, and E2E results appear in the HTML report. |
| Demo test failure | The job reports failure and uploads its HTML report with the configured trace, screenshot, and video attachments. |

The existing workflow retains reports for seven days. The [onboarding instructions](../onboarding/getting-started.md#github-actions) describe both modes and artifact names. A hosted run will verify input routing and artifact upload after publication.

With `CI=true` and one Chromium worker, the full local regression passed all 28 cases in 4.3 minutes against the public demo. In a separate run, an intentional smoke failure against an invalid loopback port produced the HTML report, trace, screenshot, and video. Both results are local evidence.

## Current Project Status

Plan and deliver coverage by product module. Review one package of discovery, expected results, environment and data prerequisites, and anticipated framework changes before implementation. Run local checks throughout the module and bring the completed changes, execution evidence, and deferred scenarios to one consolidated review and PR. Record explicit Git authorization for the batch in accordance with `AGENTS.md`.

Keep the batch local through discovery, implementation, regression, and review. Before committing, verify every approved workflow, review the complete diff, and record any deferred scenarios and their prerequisites. Use one commit and one PR for the completed batch. Group related screens and supporting framework changes when they share user workflows or test data.

The local suite contains 24 UI cases, three PIM API cases, and one E2E journey from Admin to PIM.

### Risk and Coverage Matrix

The OrangeHRM public demo and its shared Admin account are the sole project target. Supply the example credentials through `ORANGEHRM_USERNAME` and `ORANGEHRM_PASSWORD`. Use existing data for the read-only regression. Flows that require persistent changes, independent roles, or seeded data are outside the portfolio acceptance criteria. The local Chromium baseline contains 24 passing UI cases. Authentication is the hosted demo smoke.

| Module | Priority and risk | Automated evidence | Remaining demo coverage |
|---|---|---|---|
| Authentication | P0. Valid users lose access or invalid credentials are accepted. | 4 cases covering [valid login](../../tests/ui/auth/login.spec.ts), [invalid credentials and required fields](../../tests/ui/auth/login-negative.spec.ts). | The hosted workflow runs login smoke. |
| PIM | P1. Directory filters return the wrong employee. | [5 UI cases](../../tests/ui/pim/employee-directory.spec.ts) cover directory search, reset, details, and cancel. [3 API cases](../../tests/api/pim/employees.spec.ts) cover list shape, exact ID, and empty results. | Combined filters are covered at UI level. |
| Admin | P1. Filters return unrelated accounts or the account points to the wrong employee. | [5 UI cases](../../tests/ui/admin/admin-lists.spec.ts) cover username and role/status filters, reset, and cancellation. [E2E-01](../../tests/e2e/admin-to-pim.spec.ts) verifies the linked employee. | Coverage reflects the single public Admin role. |
| Leave | P1. Date filters show incorrect results. | [4 UI cases](../../tests/ui/leave/leave-list-date-filters.spec.ts) cover empty date ranges, reset, and date validation. | Positive results require a matching request in the public dataset. |
| Recruitment | P1. Filters return unrelated candidates or vacancies. | [6 UI cases](../../tests/ui/recruitment/recruitment-lists.spec.ts) cover candidate and vacancy filters, reset, and cancel. | Exclusion by status requires distinguishable records in the public dataset. |

The read-only PIM API batch verified response shape, matching criteria, and empty results. The Admin-to-PIM E2E journey verifies the employee identity associated with a system user. The [execution guide](../onboarding/getting-started.md#run-the-test-suites) documents installation, suite selection, CI triggers, and report access.

The local closure check used a clean snapshot of the working tree and installed dependencies from the lockfile. TypeScript and lint passed. The separate suites discovered 24 UI, three API, and one E2E case. All 28 passed against the public demo in Chromium in 1.9 minutes with two workers, and Playwright generated the HTML report. This evidence covers the local snapshot.

### Admin to PIM Read-Only E2E Batch

**E2E-01** verifies that a system account resolves to the same employee in Admin and PIM. Chromium discovery confirmed the journey with the public Admin account. Select an existing row with a username and an associated employee at runtime.

1. In System Users, search by the selected username. Match the successful GET to `/api/v2/admin/users` using `username`. Find the exact `userName` entry in `data` and capture its `employee.employeeId` and `employee.empNumber`.
2. Open PIM and search using that employee ID. Verify one row has the exact ID and open its details.
3. Verify the Personal Details route ends in `/empNumber/<empNumber>` for the linked employee and that the Employee Id field eventually equals the ID obtained from Admin.

The observed Admin employee name differed from the exact suggestion in PIM. The [E2E spec](../../tests/e2e/admin-to-pim.spec.ts) uses the two IDs for the identity assertions and the existing Page Objects for login, Admin, and PIM. It keeps employee data in memory. The public-demo Chromium regression passed all 28 cases in 2.5 minutes with two workers. Type checking and lint also passed.

### Leave Module Discovery

Chromium exploration on December 2, 2026 confirmed that the public demo admin account could open the following views. The exploration did not submit or assign leave.

| View | Observed route and controls | Proposed coverage |
|---|---|---|
| Leave List | `/web/index.php/leave/viewLeaveList`. Date range, status, leave type, employee name and sub-unit filters, with Search and Reset. | Verify list access and filter reset. Use controlled requests to verify that each filter includes expected records and excludes non-matches. |
| My Leave | `/web/index.php/leave/viewMyLeaveList`. Date range, status and leave type filters. | Use an employee account and seeded requests to verify that the list contains the employee's requests. Confirm the role and visibility rules first. |
| Apply | `/web/index.php/leave/applyLeave`. Leave type, balance, date range and comments. | In a controlled environment, verify form validation and an employee request that appears in My Leave. Confirm entitlement, request transitions and cleanup before approval. |
| Assign Leave | `/web/index.php/leave/assignLeave`. Employee, leave type, balance, date range and comments. | In a controlled environment, verify that an authorized user assigns leave to the intended employee and that both views reflect it. |

#### Leave List Date Filters Batch

Status: Implemented and validated in Chromium against the public demo. The tests use an authenticated demo administrator and read-only operations on leave records.

| ID | Flow | Expected validation |
|---|---|---|
| LEAVE-01 | Navigate to Leave List and wait for both dates to populate. Enter a far-future date range, blur each input, and select Search. | The list request uses the selected dates. The persistent result header shows `No Records Found`. |
| LEAVE-02 | Start from the loaded list and capture its initial date values. Submit a different date range and select Reset. | Both dates return to the captured values and the list reloads. |
| LEAVE-03 | Enter malformed text in From Date, blur the input, and select Search. | The From Date group shows the date format error. The demo displayed `Should be a valid date in yyyy-dd-mm format`. |
| LEAVE-04 | Enter valid dates with To Date earlier than From Date, then select Search. | The To Date field shows `To date should be after from date`. |

Use the `Leave` link, the `Leave List` heading, and the exact `Search` and `Reset` button names. Scope the date inputs to `.oxd-input-group` by their exact field label and use the textbox role inside each group. Scope the persistent empty state to `.orangehrm-header-container` because the same message can appear in a transient toast. Read the format from the date input placeholder. The demo used `yyyy-dd-mm`, which differs from the ISO date values in the request. Wait for the GET to `/api/v2/leave/employees/leave-requests` with the selected dates so prior list requests cannot satisfy the search wait. Capture the initial dates after they populate because the configured leave period can change.

The [Leave List page object](../../src/pages/LeaveListPage.ts) centralizes the controls and the dedicated [UI spec](../../tests/ui/leave/leave-list-date-filters.spec.ts) reuses the existing login flow. The regression includes the four Leave cases alongside authentication and PIM. TypeScript and lint checks also apply.

Positive result membership for status, type, employee, and sub-unit filters depends on finding known matching and non-matching requests in the demo. Employee submission, approval, assignment, and balance changes are outside the demo portfolio scope.

### Recruitment Module Planning

Status: Six read-only scenarios implemented and passed in Chromium against the public demo. The scenarios leave candidate and vacancy records unchanged.

Treat Candidates and Vacancies as one module batch. The public demo is appropriate for read-only navigation, list filters, form inspection, and cancel flows. Use an authorized environment for changes to business records and tests that require known candidate or vacancy data.

Chromium discovery confirmed `Candidates` at `/web/index.php/recruitment/viewCandidates` and `Vacancies` at `/web/index.php/recruitment/viewJobVacancy`. Candidates provides a Keywords textbox. Scope it to the form input group with the exact `Keywords` text. Both lists expose exact Search and Reset buttons. The Add button matched by name with `/Add/` resolves to one element on each list. `Add Candidate` displays Full Name, Vacancy, and Email. `Add Vacancy` displays Vacancy Name, Job Title, Hiring Manager, and Number of Positions. Cancel returns to the corresponding list in both flows.

| Workflow | Acceptance criteria to confirm in discovery | Data or environment |
|---|---|---|
| REC-01 | Search Candidates using a unique synthetic keyword. After the successful request carrying that keyword, verify there are zero candidate rows. | Public demo. The filtered request and zero rows were verified. |
| REC-02 | Start with a populated Candidates list, apply the empty keyword search, and reset. Verify the keyword clears and the list is populated again. | Public demo with existing rows. Verified in Chromium. |
| REC-03 | Open Add Candidate from Candidates, verify Full Name and Email are present, and cancel. Verify the Candidates list returns. | Public demo. Navigation, fields, and cancel were verified. |
| REC-04 | Open Vacancies, select a status from a visible vacancy, and search. After the filtered response, verify the results are nonempty and all displayed statuses match. | Filtered request and visible statuses verified. The sampled demo list had one distinct status. Seed vacancies with differing statuses to verify exclusion. |
| REC-05 | Capture the initial vacancy status filter, select a different status and search, then reset. Verify the filter returns to its initial value. | Public demo. Reset was verified in Chromium. |
| REC-06 | Open Add Vacancy from Vacancies, verify Vacancy Name and Hiring Manager are present, and cancel. Verify the Vacancies list returns. | Public demo. Navigation, fields, and cancel were verified. |
| Candidate and vacancy lifecycle | Create a vacancy, associate a candidate, and confirm the application transition. | Outside the demo portfolio scope because it changes shared records. |

For search synchronization, match the successful GET to `/api/v2/recruitment/candidates` by the synthetic `keywords` value. Match the GET to `/api/v2/recruitment/vacancies` by the presence of the `status` filter. Use the table and rendered rows for the result assertions. Scope the Status control by the exact label and use its listbox option to select the observed value.

The [Recruitment page object](../../src/pages/RecruitmentPage.ts) centralizes list controls and the [Recruitment spec](../../tests/ui/recruitment/recruitment-lists.spec.ts) reuses the login flow. All six Recruitment cases passed. The earlier 17-case run exposed a PIM-03 autocomplete failure. The [PIM stabilization batch](pim-coverage-analysis.md#pim-directory-stabilization-batch) resolved it before the 28-case regression passed.

### Admin Read-Only Batch

Chromium discovery verified System Users and Job Titles using the public demo administrator. This batch exercises search, reset, and form cancellation without saving administrative changes.

| ID | Flow and expected result |
|---|---|
| ADMIN-01 | Capture the username from the Username column of a visible row. Search for it and verify the filtered result contains that username in the Username column. The same text can also appear in the User Role column. |
| ADMIN-02 | Search for a unique synthetic username. Verify no rows are returned. Reset clears Username and restores the populated list. |
| ADMIN-03 | Select the role and status of a visible user and search. Verify the response carries both filters, the result is nonempty, and each displayed row shows the selected role and status. Reset restores both initial selections. |
| ADMIN-04 | Open Add User, verify the role, employee, status, username, and password fields are present, and cancel. Verify the System Users list returns. |
| ADMIN-05 | Open Job Titles from the Job menu and verify the job-title and description columns. Open Add Job Title, verify the name and description fields are present, and cancel. Verify the original list returns. |

System Users is at `/web/index.php/admin/viewSystemUsers` and Job Titles is at `/web/index.php/admin/viewJobTitleList`. Scope the Username input to its exact label group. Match the successful `/api/v2/admin/users` GET using `username` for username searches or `userRoleId` and `status` for combined searches. Select role and status through listbox options scoped to their respective controls. Use exact headings for list and form transitions. The Add buttons and exact Cancel buttons were verified in both views.

The [Admin page object](../../src/pages/AdminPage.ts) and [Admin UI spec](../../tests/ui/admin/admin-lists.spec.ts) reuse the login flow and choose existing rows at runtime without hardcoded user identities. The Chromium regression against the public demo passed all 24 cases in 3.1 minutes, including the five new Admin cases. Type checking and lint passed. User creation, credential changes, permission checks across accounts, and job-title writes require a controlled environment with dedicated users, documented roles, and cleanup access.

### Chromium Baseline

On 2026-11-27, all four authentication scenarios passed in 20.6 seconds against the OrangeHRM public demo using Node.js 24.19.0, Playwright 1.60.0, and one Chromium worker. This is a single-run baseline. Firefox and WebKit were outside this run.

For the current setup, suite commands, and GitHub Actions behavior, see [Getting Started](../onboarding/getting-started.md#run-the-test-suites).

### Architecture Pilot

Use the shared demo for authentication and read-only flows. Keep business-record writes and cross-account validations outside this portfolio batch.

Load and validate environment settings before Playwright builds its configuration. Resolve relative routes through Playwright's `baseURL`. In the login smoke test, use the Dashboard URL and visible heading as readiness checks.

Run CI with one Chromium worker. Use static checks as required PR checks and report the external demo run independently. Upload the HTML report and configure traces, screenshots and videos for failed runs with limited retention and access. Keep authenticated browser state out of Git and uploaded artifacts.

The updated authentication suite passed all four cases in Chromium in 15.2 seconds against the public demo. Type checking and lint passed locally. A separate diagnostic run with CI settings used an invalid loopback port and confirmed that a failing smoke test produces an HTML report, trace, screenshot, and video. The hosted demo smoke passed after the runner was pinned to Ubuntu 24.04 in PR #10.
