import { expect, type Page } from '@playwright/test';

export class EmployeeDetailsPage {
  constructor(private readonly page: Page) {}

  async expectEmployeeId(id: string) {
    await expect(this.page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+$/);
    await expect(this.page.getByRole('heading', { name: 'Personal Details', exact: true })).toBeVisible();
    const employeeId = this.page.locator('.oxd-input-group')
      .filter({ has: this.page.getByText('Employee Id', { exact: true }) })
      .getByRole('textbox');
    await expect(employeeId).toHaveValue(id);
  }
}
