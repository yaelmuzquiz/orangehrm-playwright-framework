# Authentication and PIM Coverage Plan

Status: Approved directory batch implemented and validated locally. Authentication remains the smoke baseline. [PIM discovery](../discovery/pim-employee-search-flow.md)

| ID | Priority | Scenario and expected result | Layer and environment | Status |
|---|---|---|---|---|
| AUTH-01 | P0 | Valid credentials lead to the Dashboard URL and visible heading. | UI smoke, public demo | Automated |
| AUTH-02 | P1 | Invalid credentials display the authentication error and leave the user on Login. | UI, public demo | Automated |
| AUTH-03 | P1 | An empty username displays the field-level required message. | UI, public demo | Automated |
| AUTH-04 | P1 | An empty password displays the field-level required message. | UI, public demo | Automated |
| PIM-01 | P0 | Given an employee ID visible in the initial list, an exact-ID search returns the matching employee. Selecting the match opens Personal Details and the Employee Id field shows the selected ID. | UI, public demo or controlled environment | Automated |
| PIM-02 | P1 | A search for a known unused numeric ID shows the empty state. Reset clears the ID filter and restores the list. | UI, controlled data preferred | Automated |
| PIM-03 | P1 | Given a visible employee with an unambiguous autocomplete option, select that option and search. The result contains one row with the original employee ID. | UI, public demo with suitable data or controlled environment | Automated |
| PIM-04 | P1 | Create and edit a synthetic employee, confirm persistence, and clean up the record. | UI or E2E, controlled environment | Flow and data ownership pending |
| PIM-05 | P1 | Employee visibility matches each test role's documented access rules. | UI, controlled environment | Roles and expected permissions pending |
| PIM-06 | P1 | Given employees with different employment statuses, select one status and search. Every returned row shows the selected status and a known matching employee is present. | UI, controlled data | Dropdown verified. Positive validation requires seeded employees. |
| PIM-07 | P2 | Verify contact details, job and employment history, and PIM reports against documented rules using seeded employees. | UI or API, controlled environment | Product rules and data pending |

Keep the current login smoke separate from PIM coverage. For later PIM cases, consider a reusable authenticated fixture once the approved flow and data requirements are known. Evaluate API coverage when a supported test interface and the expected contract are confirmed.

## PIM Employee Directory Batch

The original implementation package covered PIM-01, PIM-02, PIM-03, and the CI runner fix. PIM-04 through PIM-07 describe risks whose proposed assertions rely on data or roles outside the public-demo portfolio scope.

Pick existing list records at runtime for PIM-01 and PIM-03. For PIM-03 require a unique autocomplete match and compare the filtered row with the original ID. For PIM-02 set `ORANGEHRM_PIM_UNUSED_EMPLOYEE_ID` to a numeric ID designated unused in the selected dataset. The default demo input `96843271` produced the empty state during discovery and local validation. Its availability can change with the public dataset.

| Scenario | Setup and steps | Acceptance criteria |
|---|---|---|
| PIM-01 | Sign in, open PIM, capture an ID from a visible record, search by that ID and open the result. | The result includes the exact ID. Personal Details loads the same ID using an auto-retrying assertion. |
| PIM-02 | Open a populated list, search for an ID known to be unused and reset. | The empty state appears in the result area. Reset clears the ID and restores the populated list. |
| PIM-03 | Given an employee with an unambiguous autocomplete match, type part of the employee name, select the correct suggestion, and search. | The filtered result includes the employee captured at setup. Returned records match the selection. |
| PIM-06 | Given seeded records with different employment statuses, select a known status and search. | The expected matching record appears. Every returned row shows the selected status. |

Use `tests/ui/pim/` for specs and reuse the login Page Object. Add PIM list and detail Page Objects under `src/pages/`. Introduce an authenticated fixture under `src/fixtures/` if it is shared across PIM cases. Keep records read-only on the public demo. Use an authorized controlled environment for data seeding and employee changes. Validate lint, type checking, the existing login suite, and each PIM case in Chromium before consolidated review. Record the environment used and any deferred cases in the PR.

Local validation on 2026-11-30 passed all seven UI cases in Chromium in 45.6 seconds with one worker. Type checking and lint also passed.

## Hosted Smoke Follow-up

The first manual run on `main` passed the static checks. The demo job stopped before login because `ubuntu-latest` selected Ubuntu 26.04 and Playwright 1.60.0 rejected that platform for Chromium. Include a one-line runner pin to `ubuntu-24.04` in the batch. Verify browser installation and the demo smoke after the fix reaches `main`. [GitHub Actions run](https://github.com/yaelmuzquiz/orangehrm-playwright-framework/actions/runs/46083131477)

## PIM API Discovery

Use the public Admin login through the existing environment variables. Inspect the authenticated employee list GET already used by the UI to confirm its response shape and filter behavior. Ground positive checks in an employee ID obtained at runtime and confirm the empty response with a deliberately unmatched query. Document supported fields and test assertions before adding a spec under `tests/api/pim/`.

The discovery used `GET /web/index.php/api/v2/pim/employees` with the existing browser session. The response contained `data`, `meta`, and `rels`. Use the first two fields for the initial contract checks.

| Case | Setup and expected result |
|---|---|
| PIM-API-01 | Query the employee list. Expect HTTP 200, a `data` array, and a numeric `meta.total`. The observed records carry `empNumber` and `employeeId`. |
| PIM-API-02 | Read an `employeeId` from the current list and apply the exact `employeeId` filter. Expect HTTP 200 and one entry with that ID, as observed during discovery. |
| PIM-API-03 | Filter by the configured unused employee ID. Expect HTTP 200, an empty `data` array, and `meta.total` equal to zero. The demo default produced that result during discovery. |

The three cases are implemented in the [PIM API spec](../../tests/api/pim/employees.spec.ts). The fixture uses the existing browser login and runs HTTP assertions through its authenticated request context. All three passed against the public demo in Chromium in 18.1 seconds. Run them with `npx playwright test tests/api/pim --project=chromium --workers=1` after loading the demo environment variables. Combined API filters need separate response-level verification before inclusion.

## PIM Directory Stabilization Batch

PIM-03 failed twice during the Recruitment regression because matching suggestions by surname substring returned three options. A read-only Chromium check on December 15, 2026 entered the full name from the employee list, selected its uniquely matching autocomplete option, and verified one result with the original employee ID.

| Case | Validation for this batch |
|---|---|
| PIM-01 | Exact ID search opens Personal Details for the same ID. |
| PIM-02 | A designated unused ID shows the empty result. Reset clears the input and restores employee rows. |
| PIM-03 | Build the full name from the visible row, select the exact autocomplete option, and assert that the result has the original ID. If that name is genuinely duplicated, check another visible row with a complete name and a unique option. Report an explicit data prerequisite if no suitable row exists. |

## Expanded Read-Only Batch

| Case | Flow and expected results |
|---|---|
| PIM-08 | Read a complete name and ID from a visible row. Select the exact autocomplete option, enter that ID, and search. Verify the filtered request includes both criteria and that the sole result has the captured ID. Replace the ID with another existing employee's ID and verify zero results. Reset restores both inputs to empty and reloads employee rows. |
| PIM-09 | Open Add Employee from the list. Verify the First Name and Last Name inputs and Employee Id label. Cancel and verify the Employee Information heading returns. |

The batch implements PIM-03, PIM-08, and PIM-09 in the Employee List page object and existing PIM spec. It uses existing employee records without editing or creating them. PIM-03 and PIM-08 each passed twice in fresh Chromium contexts against the public demo. Type checking and lint passed.

The full Chromium regression passed all 19 cases in 2.5 minutes, including all five PIM cases.

The autocomplete initially exposes a `Searching` option. Wait for the successful employee response with `nameOrId` set to the entered full name and for a result to replace that placeholder before checking uniqueness. A filtered list request uses `empNumber` for the selected suggestion and `employeeId` for the ID filter.
