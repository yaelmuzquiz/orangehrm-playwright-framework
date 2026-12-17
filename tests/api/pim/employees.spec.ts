import { expect, test as base } from '@playwright/test';
import { PimClient, type EmployeeListResponse } from '../../../src/api/PimClient';
import env from '../../../src/config/env';
import DashboardPage from '../../../src/pages/DashboardPage';
import LoginPage from '../../../src/pages/LoginPage';

const test = base.extend<{ pim: PimClient }>({
  pim: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.navigate();
    await login.login(env.ORANGEHRM_USERNAME, env.ORANGEHRM_PASSWORD);
    await new DashboardPage(page).isDisplayed();
    await use(new PimClient(page.request));
  },
});

test('PIM-API-01 returns employee records and a total', async ({ pim }) => {
  const response = await pim.listEmployees();

  expect(response.status()).toBe(200);
  const body: EmployeeListResponse = await response.json();
  expect(Array.isArray(body.data)).toBe(true);
  expect(Number.isInteger(body.meta?.total)).toBe(true);
  expect(body.meta.total).toBeGreaterThanOrEqual(body.data.length);
  expect(body.data.every(record => Number.isInteger(record.empNumber)
    && typeof record.employeeId === 'string')).toBe(true);
});

test('PIM-API-02 returns the matching record for an existing employee ID', async ({ pim }) => {
  const list = await pim.listEmployees();
  expect(list.status()).toBe(200);
  const body: EmployeeListResponse = await list.json();
  const employeeId = body.data.find(record => record.employeeId.trim())?.employeeId;
  if (!employeeId) throw new Error('PIM API requires at least one employee with an ID');

  const response = await pim.listEmployees(employeeId);

  expect(response.status()).toBe(200);
  const result: EmployeeListResponse = await response.json();
  expect(result.data.map(record => record.employeeId)).toEqual([employeeId]);
});

test('PIM-API-03 returns an empty list and zero total for an unused ID', async ({ pim }) => {
  const unusedId = process.env.ORANGEHRM_PIM_UNUSED_EMPLOYEE_ID ?? '96843271';

  const response = await pim.listEmployees(unusedId);

  expect(response.status()).toBe(200);
  const body: EmployeeListResponse = await response.json();
  expect(body.data).toEqual([]);
  expect(body.meta.total).toBe(0);
});
