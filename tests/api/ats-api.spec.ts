import { expect, test } from '@playwright/test';
import { demoUser, unique, uniqueEmail } from '../../fixtures/data';

test('API refuses requests without a session', async ({ request }) => {
  const response = await request.get('/api/jobs');
  expect(response.status()).toBe(401);
});

test.describe('Signed-in API', () => {
  test.beforeEach(async ({ request }) => {
    const response = await request.post('/api/login', { data: demoUser });
    expect(response.status()).toBe(200);
  });

  test('created job appears in the list @smoke', async ({ request }) => {
    const data = { title: unique('API Tester'), department: 'Quality' };
    const created = await request.post('/api/jobs', { data });
    expect(created.status()).toBe(201);
    const jobs = await (await request.get('/api/jobs')).json();
    expect(jobs).toContainEqual(expect.objectContaining(data));
  });

  test('job without a department returns 400', async ({ request }) => {
    const response = await request.post('/api/jobs', { data: { title: 'No department' } });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: 'Department is required' });
  });

  test('candidate cannot skip pipeline stages', async ({ request }) => {
    const [job] = await (await request.get('/api/jobs')).json();
    const created = await request.post('/api/candidates', {
      data: { name: unique('Laila'), email: uniqueEmail(), jobId: job.id },
    });
    const { id } = await created.json();
    const response = await request.patch(`/api/candidates/${id}`, { data: { stage: 'Hired' } });
    expect(response.status()).toBe(422);
    expect(await response.json()).toEqual({ error: 'Cannot move from Applied to Hired' });
  });
});
