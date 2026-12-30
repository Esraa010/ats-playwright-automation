import { demoUser } from '../fixtures/data';
import { expect, test as setup } from '../fixtures/test';

// Sign in once and reuse the session, so UI tests do not repeat the login steps.
setup('sign in and save session', async ({ page, loginPage, jobsPage }) => {
  await loginPage.goto();
  await loginPage.login(demoUser.email, demoUser.password);
  await expect(jobsPage.heading).toBeVisible();
  await page.context().storageState({ path: '.auth/user.json' });
});
