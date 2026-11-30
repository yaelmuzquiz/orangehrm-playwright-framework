import { expect, type Locator, type Page } from '@playwright/test';

export class EmployeeListPage {
  readonly rows: Locator;
  readonly employeeId: Locator;
  readonly emptyResult: Locator;

  constructor(private readonly page: Page) {
    this.rows = page.getByRole('table').locator('.oxd-table-card');
    this.employeeId = this.field('Employee Id');
    this.emptyResult = page.locator('.orangehrm-horizontal-padding.orangehrm-vertical-padding')
      .getByText('No Records Found', { exact: true });
  }

  async open() {
    await this.page.getByRole('link', { name: 'PIM', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Employee Information', exact: true })).toBeVisible();
    await expect(this.rows.first(), 'PIM requires a populated employee list').toBeVisible();
  }

  async firstEmployee() {
    const [id, firstName, lastName] = (await this.rows.first().getByRole('cell').allTextContents())
      .slice(1, 4).map(value => value.trim());
    expect(id, 'The first employee requires an ID').toBeTruthy();
    return { id, firstName, lastName };
  }

  matchingId(id: string) {
    return this.rows.getByRole('cell', { name: id, exact: true });
  }

  async searchById(id: string) {
    await this.employeeId.fill(id);
    await this.search();
  }

  async searchByName(firstName: string, lastName: string) {
    expect(firstName, 'The employee requires a first name').toBeTruthy();
    expect(lastName, 'The employee requires a last name').toBeTruthy();
    await this.field('Employee Name').fill(firstName.split(/\s+/)[0]);
    const option = this.page.getByRole('listbox').getByRole('option').filter({ hasText: lastName });
    await expect(option, 'The chosen employee requires a unique autocomplete match').toHaveCount(1);
    await option.click();
    await this.search();
  }

  async reset() {
    await this.page.getByRole('button', { name: 'Reset', exact: true }).click();
  }

  private field(label: string) {
    return this.page.locator('.oxd-input-group')
      .filter({ has: this.page.getByText(label, { exact: true }) })
      .getByRole('textbox');
  }

  private async search() {
    await Promise.all([
      this.page.waitForResponse(response => response.ok()
        && response.request().method() === 'GET'
        && new URL(response.url()).pathname.endsWith('/pim/employees')),
      this.page.getByRole('button', { name: 'Search', exact: true }).click(),
    ]);
  }
}
