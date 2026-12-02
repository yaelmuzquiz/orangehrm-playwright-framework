import { expect, test } from '@playwright/test';
import env from '../../../src/config/env';
import DashboardPage from '../../../src/pages/DashboardPage';
import { LeaveListPage } from '../../../src/pages/LeaveListPage';
import LoginPage from '../../../src/pages/LoginPage';

const futureFrom = '2090-01-01';
const futureTo = '2090-01-02';

test.describe('Leave List date filters @functional-ui', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.navigate();
    await login.login(env.ORANGEHRM_USERNAME, env.ORANGEHRM_PASSWORD);
    await new DashboardPage(page).isDisplayed();
    await new LeaveListPage(page).open();
  });

  test('LEAVE-01 shows an empty result for the selected future range', async ({ page }) => {
    const leaveList = new LeaveListPage(page);

    await leaveList.searchByDateRange(futureFrom, futureTo);

    await expect(leaveList.emptyResult).toBeVisible();
  });

  test('LEAVE-02 resets both dates to the initial leave period', async ({ page }) => {
    const leaveList = new LeaveListPage(page);
    const initialFrom = await leaveList.fromDate.inputValue();
    const initialTo = await leaveList.toDate.inputValue();

    await leaveList.searchByDateRange(futureFrom, futureTo);
    await leaveList.resetDates();

    await expect(leaveList.fromDate).toHaveValue(initialFrom);
    await expect(leaveList.toDate).toHaveValue(initialTo);
  });

  test('LEAVE-03 displays a format error for a malformed start date', async ({ page }) => {
    const leaveList = new LeaveListPage(page);

    await leaveList.fillFromDate('invalid');
    await leaveList.submitSearch();

    await leaveList.expectInvalidFromDate();
  });

  test('LEAVE-04 displays an error when the end date precedes the start date', async ({ page }) => {
    const leaveList = new LeaveListPage(page);

    await leaveList.fillDateRange(futureTo, futureFrom);
    await leaveList.submitSearch();

    await leaveList.expectInvalidDateRange();
  });
});
