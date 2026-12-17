import { expect, test } from '@playwright/test';
import env from '../../../src/config/env';
import DashboardPage from '../../../src/pages/DashboardPage';
import LoginPage from '../../../src/pages/LoginPage';
import { EmployeeDetailsPage } from '../../../src/pages/EmployeeDetailsPage';
import { EmployeeListPage } from '../../../src/pages/EmployeeListPage';

test.describe('PIM employee directory @functional-ui', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.navigate();
    await login.login(env.ORANGEHRM_USERNAME, env.ORANGEHRM_PASSWORD);
    await new DashboardPage(page).isDisplayed();
    await new EmployeeListPage(page).open();
  });

  test('PIM-01 finds an employee by ID and opens the matching details', async ({ page }) => {
    const directory = new EmployeeListPage(page);
    const { id } = await directory.firstEmployee();

    await directory.searchById(id);

    await expect(directory.rows).toHaveCount(1);
    await directory.matchingId(id).click();
    await new EmployeeDetailsPage(page).expectEmployeeId(id);
  });

  test('PIM-02 shows an empty result and restores the list after reset', async ({ page }) => {
    const directory = new EmployeeListPage(page);
    const unusedId = process.env.ORANGEHRM_PIM_UNUSED_EMPLOYEE_ID ?? '96843271';

    await directory.searchById(unusedId);
    await expect(directory.emptyResult).toBeVisible();
    await expect(directory.rows).toHaveCount(0);

    await directory.reset();

    await expect(directory.employeeId).toHaveValue('');
    await expect(directory.rows.first()).toBeVisible();
  });

  test('PIM-03 finds the employee selected from name autocomplete', async ({ page }) => {
    const directory = new EmployeeListPage(page);
    const id = await directory.selectEmployeeByFullName();

    await directory.searchSelectedEmployee();

    await expect(directory.rows).toHaveCount(1);
    await expect(directory.matchingId(id)).toBeVisible();
  });

  test('PIM-08 combines name and ID filters and resets both', async ({ page }) => {
    const directory = new EmployeeListPage(page);
    const id = await directory.selectEmployeeByFullName();
    const otherId = await directory.anotherEmployeeId(id);

    await directory.searchSelectedEmployee(id);
    await expect(directory.rows).toHaveCount(1);
    await expect(directory.matchingId(id)).toBeVisible();

    await directory.searchSelectedEmployee(otherId);
    await expect(directory.emptyResult).toBeVisible();
    await expect(directory.rows).toHaveCount(0);

    await directory.reset();
    await expect(directory.employeeName).toHaveValue('');
    await expect(directory.employeeId).toHaveValue('');
    await expect(directory.rows.first()).toBeVisible();
  });

  test('PIM-09 opens and cancels the Add Employee form', async ({ page }) => {
    const directory = new EmployeeListPage(page);

    await directory.openAddEmployee();
    await directory.cancelAddEmployee();
  });
});
