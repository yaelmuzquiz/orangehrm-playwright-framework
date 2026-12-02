# PIM Employee Search and Details Discovery

## Objective and Preconditions

An authenticated HR administrator can find an employee by ID and open the matching Personal Details view. The public demo exploration used Chromium and existing records. Employee identifiers and personal details were omitted from the evidence.

## Observed Flow

| Action | Observed result |
|---|---|
| Open PIM from the main menu | Employee Information appears at `/web/index.php/pim/viewEmployeeList`. The list provides filters for employee name, ID, employment status, inclusion, supervisor, job title, and sub unit. |
| Read an ID from a visible row, enter it in Employee Id, and select Search | One cell with that exact ID appeared in the filtered results. |
| Select the matching ID cell | The Personal Details heading appeared at `/web/index.php/pim/viewPersonalDetails/empNumber/<number>`. The Employee Id field eventually showed the ID read from the list. |
| Search for an unused numeric ID | The list displayed `No Records Found`. |
| Select Reset after the empty result | Employee Id became empty and employee rows appeared again. |
| Enter the first name from a visible employee, select the unique suggestion matching the last name, and search | The list returned one row with the original employee ID. |
| Open Employment Status | The dropdown displayed selectable options. The sampled list had no rows with populated employment statuses, so a positive filter check needs seeded data. |

## Locator Candidates

| Element | Locator observed in Chromium |
|---|---|
| PIM navigation | `getByRole('link', { name: 'PIM', exact: true })` |
| List heading | `getByRole('heading', { name: 'Employee Information', exact: true })` |
| Employee Id | `locator('.oxd-input-group').filter({ has: page.getByText('Employee Id', { exact: true }) }).getByRole('textbox')` resolved to one element. |
| Search and Reset | `getByRole('button', { name: 'Search', exact: true })` and the equivalent locator for `Reset`. |
| Matched ID | `getByRole('cell', { name: employeeId, exact: true })` after filtering. |
| Empty result | `locator('.orangehrm-horizontal-padding.orangehrm-vertical-padding').getByText('No Records Found', { exact: true })` targets the persistent result summary. The same text also appeared in a transient toast. |
| Details heading | `getByRole('heading', { name: 'Personal Details', exact: true })` |
| Employee Name and Employment Status | Scope to the corresponding `.oxd-input-group` by its exact label text. Employee Name contains a textbox. Employment Status opens from the visible `-- Select --` text. Both menus expose options through `getByRole('listbox').getByRole('option')`. |

Avoid depending on the total row count, row order, or a fixed demo employee. Use a known unused employee ID from the controlled dataset for repeatable empty-state coverage.

## Pending Discovery

Assert the detail ID with an auto-retrying `toHaveValue(employeeId)` because the field can appear before the record loads. Verify employee name autocomplete, combined filters, and role-specific visibility before specifying automated assertions for those cases.
