import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import env from '../../../src/config/env';
import { AdminPage } from '../../../src/pages/AdminPage';
import DashboardPage from '../../../src/pages/DashboardPage';
import LoginPage from '../../../src/pages/LoginPage';

test.describe('Admin lists @functional-ui', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.navigate();
    await login.login(env.ORANGEHRM_USERNAME, env.ORANGEHRM_PASSWORD);
    await new DashboardPage(page).isDisplayed();
    await new AdminPage(page).openUsers();
  });

  test('ADMIN-01 finds an existing account by username', async ({ page }) => {
    const admin = new AdminPage(page);
    const username = await admin.firstUsername();

    await admin.searchByUsername(username);

    await expect.poll(() => admin.visibleUsernames()).toContain(username);
  });

  test('ADMIN-02 shows no matches for an unknown username and resets the list', async ({ page }) => {
    const admin = new AdminPage(page);
    await expect(admin.rows.first()).toBeVisible();

    await admin.searchByUsername(`qa-${randomUUID().slice(0, 12)}`);
    await expect(admin.rows).toHaveCount(0);

    await admin.reset();
    await expect(admin.username).toHaveValue('');
    await expect(admin.rows.first()).toBeVisible();
  });

  test('ADMIN-03 combines role and status, then resets both filters', async ({ page }) => {
    const admin = new AdminPage(page);
    await expect(admin.rows.first()).toBeVisible();
    const selected = await admin.userRoleAndStatus(admin.rows.first());
    const initialRole = (await admin.userRole.innerText()).trim();
    const initialStatus = (await admin.status.innerText()).trim();

    await admin.searchByRoleAndStatus(selected.role, selected.status);

    await expect.poll(async () => {
      const results = await Promise.all((await admin.rows.all()).map(row => admin.userRoleAndStatus(row)));
      return results.length > 0 && results.every(({ role, status }) =>
        role === selected.role && status === selected.status);
    }).toBe(true);

    await admin.reset();
    await expect(admin.userRole).toHaveText(initialRole);
    await expect(admin.status).toHaveText(initialStatus);
  });

  test('ADMIN-04 opens and cancels Add User', async ({ page }) => {
    const admin = new AdminPage(page);

    await admin.openAddForm('Add User');
    for (const label of ['User Role', 'Employee Name', 'Status', 'Username', 'Password', 'Confirm Password']) {
      await expect(admin.formLabel(label)).toBeVisible();
    }

    await admin.cancelAddForm('System Users');
  });

  test('ADMIN-05 checks Job Titles and cancels Add Job Title', async ({ page }) => {
    const admin = new AdminPage(page);
    await admin.openJobTitles();
    await expect(admin.headers.filter({ hasText: 'Job Titles' })).toBeVisible();
    await expect(admin.headers.filter({ hasText: 'Job Description' })).toBeVisible();

    await admin.openAddForm('Add Job Title');
    await expect(admin.formLabel('Job Title')).toBeVisible();
    await expect(admin.formLabel('Job Description')).toBeVisible();

    await admin.cancelAddForm('Job Titles');
  });
});
