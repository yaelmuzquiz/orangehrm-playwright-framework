import { expect, type Locator, type Page } from '@playwright/test';

type RecruitmentList = 'Candidates' | 'Vacancies';

export class RecruitmentPage {
  readonly rows: Locator;
  readonly keywords: Locator;
  readonly status: Locator;

  constructor(private readonly page: Page) {
    this.rows = page.getByRole('table').locator('.oxd-table-card');
    this.keywords = this.filterGroup('Keywords').getByRole('textbox');
    this.status = this.filterGroup('Status').locator('.oxd-select-text');
  }

  async open(list: RecruitmentList) {
    await this.page.getByRole('link', { name: 'Recruitment', exact: true }).click();
    if (list === 'Vacancies') {
      await this.page.getByText('Vacancies', { exact: true }).click();
    }
    await this.expectList(list);
  }

  async searchCandidates(keyword: string) {
    await this.keywords.fill(keyword);
    await this.search('candidates', params => params.get('keywords') === keyword);
  }

  async searchVacanciesByStatus(status: string) {
    await this.status.click();
    await this.page.getByRole('listbox').getByRole('option', { name: status, exact: true }).click();
    await this.search('vacancies', params => params.has('status'));
  }

  async resetFilters() {
    await this.page.getByRole('button', { name: 'Reset', exact: true }).click();
  }

  async visibleVacancyStatuses() {
    const rows = await this.rows.all();
    return Promise.all(rows.map(async row => (await row.getByRole('cell').nth(4).innerText()).trim()));
  }

  async openAddForm(heading: 'Add Candidate' | 'Add Vacancy') {
    await this.page.getByRole('button', { name: /Add/ }).click();
    await expect(this.page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  }

  async cancelAddForm(list: RecruitmentList) {
    await this.page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await this.expectList(list);
  }

  formField(label: string) {
    return this.page.locator('form').getByText(label, { exact: true });
  }

  private async expectList(list: RecruitmentList) {
    await expect(this.page.getByRole('heading', { name: list, exact: true })).toBeVisible();
    await expect(this.page.getByRole('table').getByRole('columnheader').first()).toBeVisible();
  }

  private filterGroup(label: string) {
    return this.page.locator('form .oxd-input-group')
      .filter({ has: this.page.getByText(label, { exact: true }) });
  }

  private async search(resource: string, matches: (params: URLSearchParams) => boolean) {
    await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return response.ok()
          && response.request().method() === 'GET'
          && url.pathname.endsWith(`/api/v2/recruitment/${resource}`)
          && matches(url.searchParams);
      }),
      this.page.getByRole('button', { name: 'Search', exact: true }).click(),
    ]);
  }
}
