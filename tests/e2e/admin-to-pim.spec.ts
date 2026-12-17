import { expect, test } from '@playwright/test';
import env from '../../src/config/env';
import { AdminPage } from '../../src/pages/AdminPage';
import DashboardPage from '../../src/pages/DashboardPage';
import { EmployeeDetailsPage } from '../../src/pages/EmployeeDetailsPage';
import { EmployeeListPage } from '../../src/pages/EmployeeListPage';
import LoginPage from '../../src/pages/LoginPage';

interface AdminUserSearchResponse {
  data: Array<{
    userName: string;
    employee: { employeeId: string; empNumber: number } | null;
  }>;
}

test('E2E-01 opens the PIM employee linked to an Admin account', async ({ page }) => {
  const login = new LoginPage(page);
  await login.navigate();
  await login.login(env.ORANGEHRM_USERNAME, env.ORANGEHRM_PASSWORD);
  await new DashboardPage(page).isDisplayed();

  const admin = new AdminPage(page);
  await admin.openUsers();
  const username = await admin.firstLinkedUsername();
  const response = await admin.searchByUsername(username);
  const users: AdminUserSearchResponse = await response.json();
  const employee = users.data.find(user => user.userName === username)?.employee;
  if (!employee?.employeeId || !Number.isInteger(employee.empNumber)) {
    throw new Error('The selected Admin account requires both PIM employee identifiers');
  }

  const directory = new EmployeeListPage(page);
  await directory.open();
  await directory.searchById(employee.employeeId);
  await expect(directory.rows).toHaveCount(1);
  await directory.matchingId(employee.employeeId).click();

  await new EmployeeDetailsPage(page).expectEmployeeId(employee.employeeId);
  await expect(page).toHaveURL(url => url.pathname.endsWith(`/empNumber/${employee.empNumber}`));
});
