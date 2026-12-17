import type { APIRequestContext } from '@playwright/test';

export interface EmployeeListResponse {
  data: Array<{ empNumber: number; employeeId: string }>;
  meta: { total: number };
}

export class PimClient {
  constructor(private readonly request: APIRequestContext) {}

  listEmployees(employeeId?: string) {
    const params = new URLSearchParams({ limit: '10', offset: '0' });
    if (employeeId !== undefined) params.set('employeeId', employeeId);

    return this.request.get('web/index.php/api/v2/pim/employees', { params });
  }
}
