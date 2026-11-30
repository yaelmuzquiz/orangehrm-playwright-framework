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

The implementation package covers PIM-01, PIM-02, PIM-03, and the CI runner fix. Review PIM-06 with the same module so the seeded-data requirement is explicit. PIM-04, PIM-05, PIM-06, and PIM-07 can enter implementation once an authorized controlled environment and the required roles and data are available.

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
