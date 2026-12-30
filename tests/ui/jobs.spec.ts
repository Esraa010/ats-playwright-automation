import { unique } from '../../fixtures/data';
import { expect, test } from '../../fixtures/test';

test.describe('Jobs', () => {
  test.beforeEach(async ({ jobsPage }) => jobsPage.goto());

  test('recruiter can create a job @smoke', async ({ jobsPage }) => {
    const title = unique('QA Engineer');
    await jobsPage.createJob(title, 'Engineering');
    await expect(jobsPage.row(title)).toContainText('Engineering');
  });

  test('job title is required', async ({ jobsPage }) => {
    await jobsPage.createJob('   ', 'Engineering');
    await expect(jobsPage.error).toHaveText('Job title is required');
  });

  test('search is case-insensitive and hides other jobs', async ({ jobsPage }) => {
    await expect(jobsPage.row('HR Specialist')).toBeVisible();
    await jobsPage.search('FRONTEND');
    await expect(jobsPage.row('Frontend Developer')).toBeVisible();
    await expect(jobsPage.row('HR Specialist')).toBeHidden();
  });

  test('search with no match shows an empty message', async ({ jobsPage }) => {
    await jobsPage.search(unique('missing'));
    await expect(jobsPage.emptyMessage).toBeVisible();
  });
});
