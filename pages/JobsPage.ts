import type { Locator, Page } from '@playwright/test';

export class JobsPage {
  readonly heading: Locator;
  readonly error: Locator;
  readonly emptyMessage: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Jobs' });
    this.error = page.getByRole('alert');
    this.emptyMessage = page.getByText('No jobs found');
  }

  async goto() {
    await this.page.goto('/jobs');
  }

  async createJob(title: string, department: string) {
    await this.page.getByLabel('Job title').fill(title);
    await this.page.getByLabel('Department').fill(department);
    await this.page.getByRole('button', { name: 'Create job' }).click();
  }

  async search(term: string) {
    await this.page.getByLabel('Search jobs').fill(term);
  }

  row(title: string): Locator {
    return this.page.getByRole('row').filter({ hasText: title });
  }

  async signOut() {
    await this.page.getByRole('button', { name: 'Sign out' }).click();
  }
}
