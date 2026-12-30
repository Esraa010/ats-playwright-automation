import { demoUser } from '../../fixtures/data';
import { expect, test } from '../../fixtures/test';

// These tests start signed out.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test('valid user reaches the jobs page @smoke', async ({ page, loginPage, jobsPage }) => {
    await loginPage.goto();
    await loginPage.login(demoUser.email, demoUser.password);
    await expect(page).toHaveURL('/jobs');
    await expect(jobsPage.heading).toBeVisible();
  });

  const invalidLogins = [
    { name: 'wrong password', email: demoUser.email, password: 'wrong' },
    { name: 'unknown email', email: 'nobody@example.com', password: demoUser.password },
    { name: 'empty fields', email: '', password: '' },
  ];
  for (const { name, email, password } of invalidLogins) {
    test(`shows an error for ${name}`, async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.login(email, password);
      await expect(loginPage.error).toHaveText('Invalid email or password');
      await expect(page).toHaveURL('/login');
    });
  }

  test('signed-out visitor is redirected to login', async ({ page, jobsPage }) => {
    await jobsPage.goto();
    await expect(page).toHaveURL('/login');
  });

  test('sign out ends the session', async ({ page, loginPage, jobsPage }) => {
    await loginPage.goto();
    await loginPage.login(demoUser.email, demoUser.password);
    await jobsPage.signOut();
    await expect(page).toHaveURL('/login');
    await jobsPage.goto();
    await expect(page).toHaveURL('/login');
  });
});
