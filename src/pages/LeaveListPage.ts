import { expect, type Locator, type Page } from '@playwright/test';

export class LeaveListPage {
  readonly fromDate: Locator;
  readonly toDate: Locator;
  readonly emptyResult: Locator;
  private readonly fromDateGroup: Locator;
  private readonly toDateGroup: Locator;

  constructor(private readonly page: Page) {
    this.fromDateGroup = this.dateGroup('From Date');
    this.toDateGroup = this.dateGroup('To Date');
    this.fromDate = this.fromDateGroup.getByRole('textbox');
    this.toDate = this.toDateGroup.getByRole('textbox');
    this.emptyResult = page.locator('.orangehrm-header-container')
      .getByText('No Records Found', { exact: true });
  }

  async open() {
    await this.page.getByRole('link', { name: 'Leave', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Leave List', exact: true })).toBeVisible();
    await expect(this.fromDate).toHaveValue(/\S/);
    await expect(this.toDate).toHaveValue(/\S/);
  }

  async fillFromDate(text: string) {
    await this.fromDate.fill(text);
    await this.fromDate.press('Tab');
  }

  async fillDateRange(from: string, to: string) {
    const format = await this.fromDate.getAttribute('placeholder');
    if (!format || !['yyyy', 'mm', 'dd'].every(part => format.includes(part))) {
      throw new Error(`Unsupported Leave List date format: ${format}`);
    }

    await this.fillFromDate(this.formatDate(from, format));
    await this.toDate.fill(this.formatDate(to, format));
    await this.toDate.press('Tab');
  }

  async submitSearch() {
    await this.page.getByRole('button', { name: 'Search', exact: true }).click();
  }

  async searchByDateRange(from: string, to: string) {
    await this.fillDateRange(from, to);
    await Promise.all([
      this.waitForListReload(params => params.get('fromDate') === from && params.get('toDate') === to),
      this.submitSearch(),
    ]);
  }

  async resetDates() {
    await Promise.all([
      this.waitForListReload(() => true),
      this.page.getByRole('button', { name: 'Reset', exact: true }).click(),
    ]);
  }

  async expectInvalidFromDate() {
    await expect(this.fromDateGroup.getByText(/Should be a valid date in .+ format/)).toBeVisible();
  }

  async expectInvalidDateRange() {
    await expect(this.toDateGroup.getByText('To date should be after from date', { exact: true })).toBeVisible();
  }

  private dateGroup(label: string) {
    return this.page.locator('form .oxd-input-group')
      .filter({ has: this.page.getByText(label, { exact: true }) });
  }

  private formatDate(date: string, format: string) {
    const [year, month, day] = date.split('-');
    return format.replace('yyyy', year).replace('mm', month).replace('dd', day);
  }

  private waitForListReload(matches: (params: URLSearchParams) => boolean) {
    return this.page.waitForResponse(response => {
      const url = new URL(response.url());
      return response.ok()
        && response.request().method() === 'GET'
        && url.pathname.endsWith('/api/v2/leave/employees/leave-requests')
        && matches(url.searchParams);
    });
  }
}
