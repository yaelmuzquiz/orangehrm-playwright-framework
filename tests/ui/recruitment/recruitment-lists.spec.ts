import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import env from '../../../src/config/env';
import DashboardPage from '../../../src/pages/DashboardPage';
import LoginPage from '../../../src/pages/LoginPage';
import { RecruitmentPage } from '../../../src/pages/RecruitmentPage';

test.describe('Recruitment lists @functional-ui', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.navigate();
    await login.login(env.ORANGEHRM_USERNAME, env.ORANGEHRM_PASSWORD);
    await new DashboardPage(page).isDisplayed();
  });

  test('REC-01 finds no candidates for a unique keyword', async ({ page }) => {
    const recruitment = new RecruitmentPage(page);
    await recruitment.open('Candidates');
    await expect(recruitment.rows.first(), 'Keyword search requires an initially populated list').toBeVisible();

    await recruitment.searchCandidates(randomUUID());

    await expect(recruitment.rows).toHaveCount(0);
  });

  test('REC-02 resets the keyword and restores the candidate list', async ({ page }) => {
    const recruitment = new RecruitmentPage(page);
    await recruitment.open('Candidates');
    await expect(recruitment.rows.first(), 'Candidate reset requires an initially populated list').toBeVisible();
    await recruitment.searchCandidates(randomUUID());
    await expect(recruitment.rows).toHaveCount(0);

    await recruitment.resetFilters();

    await expect(recruitment.keywords).toHaveValue('');
    await expect(recruitment.rows.first()).toBeVisible();
  });

  test('REC-03 opens and cancels Add Candidate', async ({ page }) => {
    const recruitment = new RecruitmentPage(page);
    await recruitment.open('Candidates');

    await recruitment.openAddForm('Add Candidate');
    await expect(recruitment.formField('Full Name')).toBeVisible();
    await expect(recruitment.formField('Email')).toBeVisible();

    await recruitment.cancelAddForm('Candidates');
  });

  test('REC-04 lists only vacancies with the selected status', async ({ page }) => {
    const recruitment = new RecruitmentPage(page);
    await recruitment.open('Vacancies');
    await expect(recruitment.rows.first(), 'Status search requires an existing vacancy').toBeVisible();
    const [status] = await recruitment.visibleVacancyStatuses();

    await recruitment.searchVacanciesByStatus(status);

    await expect.poll(async () => [...new Set(await recruitment.visibleVacancyStatuses())]).toEqual([status]);
  });

  test('REC-05 resets the vacancy status filter', async ({ page }) => {
    const recruitment = new RecruitmentPage(page);
    await recruitment.open('Vacancies');
    await expect(recruitment.rows.first(), 'Status reset requires an existing vacancy').toBeVisible();
    const initialStatus = (await recruitment.status.innerText()).trim();
    const [status] = await recruitment.visibleVacancyStatuses();

    await recruitment.searchVacanciesByStatus(status);
    await expect(recruitment.status).toHaveText(status);
    await recruitment.resetFilters();

    await expect(recruitment.status).toHaveText(initialStatus);
  });

  test('REC-06 opens and cancels Add Vacancy', async ({ page }) => {
    const recruitment = new RecruitmentPage(page);
    await recruitment.open('Vacancies');

    await recruitment.openAddForm('Add Vacancy');
    await expect(recruitment.formField('Vacancy Name')).toBeVisible();
    await expect(recruitment.formField('Hiring Manager')).toBeVisible();

    await recruitment.cancelAddForm('Vacancies');
  });
});
