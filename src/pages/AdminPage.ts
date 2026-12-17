import { expect, type Locator, type Page } from '@playwright/test';

export class AdminPage {
  readonly rows: Locator;
  readonly username: Locator;
  readonly userRole: Locator;
  readonly status: Locator;
  readonly headers: Locator;

  constructor(private readonly page: Page) {
    const table = page.getByRole('table');
    this.rows = table.locator('.oxd-table-card');
    this.headers = table.getByRole('columnheader');
    this.username = this.filterGroup('Username').getByRole('textbox');
    this.userRole = this.filterGroup('User Role').locator('.oxd-select-text');
    this.status = this.filterGroup('Status').locator('.oxd-select-text');
  }

  async openUsers() {
    await this.page.getByRole('link', { name: 'Admin', exact: true }).click();
    await expect(this.heading('System Users')).toBeVisible();
  }

  async openJobTitles() {
    await this.page.getByText('Job', { exact: true }).click();
    await this.page.getByText('Job Titles', { exact: true }).click();
    await expect(this.heading('Job Titles')).toBeVisible();
  }

  async firstUsername() {
    await expect(this.rows.first()).toBeVisible();
    return (await this.usernameCell(this.rows.first()).innerText()).trim();
  }

  async visibleUsernames() {
    return Promise.all((await this.rows.all()).map(async row => (await this.usernameCell(row).innerText()).trim()));
  }

  async firstLinkedUsername() {
    await expect(this.rows.first()).toBeVisible();
    for (const row of await this.rows.all()) {
      const employeeName = (await row.getByRole('cell').nth(3).innerText()).trim();
      if (employeeName) return (await this.usernameCell(row).innerText()).trim();
    }
    throw new Error('Admin to PIM requires a visible user linked to an employee');
  }

  async userRoleAndStatus(row: Locator) {
    const cells = row.getByRole('cell');
    const [role, status] = await Promise.all([cells.nth(2).innerText(), cells.nth(4).innerText()]);
    return { role: role.trim(), status: status.trim() };
  }

  async searchByUsername(username: string) {
    await this.username.fill(username);
    return this.search(params => params.get('username') === username);
  }

  async searchByRoleAndStatus(role: string, status: string) {
    await this.select(this.userRole, role);
    await this.select(this.status, status);
    await this.search(params => params.has('userRoleId') && params.has('status'));
  }

  async reset() {
    await this.page.getByRole('button', { name: 'Reset', exact: true }).click();
  }

  async openAddForm(title: 'Add User' | 'Add Job Title') {
    await this.page.getByRole('button', { name: /Add/ }).click();
    await expect(this.heading(title)).toBeVisible();
  }

  async cancelAddForm(list: 'System Users' | 'Job Titles') {
    await this.page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(this.heading(list)).toBeVisible();
  }

  formLabel(label: string) {
    return this.page.locator('form').getByText(label, { exact: true });
  }

  private heading(name: string) {
    return this.page.getByRole('heading', { name, exact: true });
  }

  private usernameCell(row: Locator) {
    return row.getByRole('cell').nth(1);
  }

  private filterGroup(label: string) {
    return this.page.locator('form .oxd-input-group')
      .filter({ has: this.page.getByText(label, { exact: true }) });
  }

  private async select(control: Locator, option: string) {
    await control.click();
    await this.page.getByRole('listbox').getByRole('option', { name: option, exact: true }).click();
  }

  private async search(matches: (params: URLSearchParams) => boolean) {
    const [response] = await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return response.ok() && response.request().method() === 'GET'
          && url.pathname.endsWith('/api/v2/admin/users') && matches(url.searchParams);
      }),
      this.page.getByRole('button', { name: 'Search', exact: true }).click(),
    ]);
    return response;
  }
}
