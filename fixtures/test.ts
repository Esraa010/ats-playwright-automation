import { test as base } from '@playwright/test';
import { CandidatesPage } from '../pages/CandidatesPage';
import { JobsPage } from '../pages/JobsPage';
import { LoginPage } from '../pages/LoginPage';

type Pages = { loginPage: LoginPage; jobsPage: JobsPage; candidatesPage: CandidatesPage };

/** Gives every test ready-made page objects. */
export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  jobsPage: async ({ page }, use) => use(new JobsPage(page)),
  candidatesPage: async ({ page }, use) => use(new CandidatesPage(page)),
});
export { expect } from '@playwright/test';
