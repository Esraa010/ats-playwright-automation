import type { Locator, Page } from '@playwright/test';

export class CandidatesPage {
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.error = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/candidates');
  }

  async addCandidate(name: string, email: string, job: string) {
    await this.page.getByLabel('Full name').fill(name);
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByRole('combobox', { name: 'Job' }).selectOption({ label: job });
    await this.page.getByRole('button', { name: 'Add candidate' }).click();
  }

  row(name: string): Locator {
    return this.page.getByRole('row').filter({ hasText: name });
  }

  stage(name: string): Locator {
    return this.row(name).getByRole('cell').nth(2);
  }

  async moveTo(name: string, stage: string) {
    await this.row(name).getByRole('button', { name: `Move to ${stage}` }).click();
  }
}
