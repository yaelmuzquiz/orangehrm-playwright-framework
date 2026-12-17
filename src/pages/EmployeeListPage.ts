import { expect, type Locator, type Page } from '@playwright/test';

export class EmployeeListPage {
  readonly rows: Locator;
  readonly employeeId: Locator;
  readonly employeeName: Locator;
  readonly emptyResult: Locator;

  constructor(private readonly page: Page) {
    this.rows = page.getByRole('table').locator('.oxd-table-card');
    this.employeeId = this.field('Employee Id');
    this.employeeName = this.field('Employee Name');
    this.emptyResult = page.locator('.orangehrm-horizontal-padding.orangehrm-vertical-padding')
      .getByText('No Records Found', { exact: true });
  }

  async open() {
    await this.page.getByRole('link', { name: 'PIM', exact: true }).click();
    await this.expectList();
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
    await this.search(params => params.get('employeeId') === id);
  }

  async selectEmployeeByFullName() {
    const options = this.page.getByRole('listbox').getByRole('option');
    const triedNames = new Set<string>();
    for (const row of await this.rows.all()) {
      const [id, firstName, lastName] = (await row.getByRole('cell').allTextContents())
        .slice(1, 4).map(value => value.trim());
      if (!id || !firstName || !lastName) continue;

      const fullName = `${firstName} ${lastName}`.replace(/\s+/g, ' ');
      if (triedNames.has(fullName)) continue;
      triedNames.add(fullName);

      await this.employeeName.clear();
      await Promise.all([
        this.waitForEmployees(params => params.get('nameOrId') === fullName),
        this.employeeName.fill(fullName),
      ]);
      await expect(options.filter({ hasNotText: /^Searching/ }).first()).toBeVisible();
      const exact = this.page.getByRole('listbox').getByRole('option', { name: fullName, exact: true });
      if (await exact.count() === 1) {
        await exact.click();
        return id;
      }
    }
    throw new Error('PIM requires a visible employee whose full name has exactly one autocomplete option');
  }

  async anotherEmployeeId(selectedId: string) {
    const rowIds = await Promise.all((await this.rows.all()).map(row => row.getByRole('cell').nth(1).innerText()));
    const otherId = rowIds.map(id => id.trim()).find(id => id && id !== selectedId);
    if (!otherId) throw new Error('Combined filters require a second visible employee ID');
    return otherId;
  }

  async searchSelectedEmployee(id?: string) {
    if (id !== undefined) await this.employeeId.fill(id);
    await this.search(params => Boolean(params.get('empNumber'))
      && (id === undefined || params.get('employeeId') === id));
  }

  async openAddEmployee() {
    await this.page.getByRole('button', { name: /Add/ }).click();
    await expect(this.page.getByRole('heading', { name: 'Add Employee', exact: true })).toBeVisible();
    await expect(this.page.getByPlaceholder('First Name', { exact: true })).toBeVisible();
    await expect(this.page.getByPlaceholder('Last Name', { exact: true })).toBeVisible();
    await expect(this.page.locator('form').getByText('Employee Id', { exact: true })).toBeVisible();
  }

  async cancelAddEmployee() {
    await this.page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await this.expectList();
  }

  async reset() {
    await this.page.getByRole('button', { name: 'Reset', exact: true }).click();
  }

  private field(label: string) {
    return this.page.locator('.oxd-input-group')
      .filter({ has: this.page.getByText(label, { exact: true }) })
      .getByRole('textbox');
  }

  private async expectList() {
    await expect(this.page.getByRole('heading', { name: 'Employee Information', exact: true })).toBeVisible();
  }

  private async search(matches: (params: URLSearchParams) => boolean) {
    await Promise.all([
      this.waitForEmployees(matches),
      this.page.getByRole('button', { name: 'Search', exact: true }).click(),
    ]);
  }

  private waitForEmployees(matches: (params: URLSearchParams) => boolean) {
    return this.page.waitForResponse(response => {
      const url = new URL(response.url());
      return response.ok() && response.request().method() === 'GET'
        && url.pathname.endsWith('/pim/employees') && matches(url.searchParams);
    });
  }
}
