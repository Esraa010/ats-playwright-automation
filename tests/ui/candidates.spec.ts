import { unique, uniqueEmail } from '../../fixtures/data';
import { expect, test } from '../../fixtures/test';

const JOB = 'Frontend Developer';

test.describe('Candidate pipeline', () => {
  test.beforeEach(async ({ candidatesPage }) => candidatesPage.goto());

  test('candidate moves from Applied to Hired @smoke', async ({ candidatesPage }) => {
    const name = unique('Mona');
    await candidatesPage.addCandidate(name, uniqueEmail(), JOB);
    await expect(candidatesPage.stage(name)).toHaveText('Applied');

    for (const stage of ['Screening', 'Interview', 'Offer', 'Hired']) {
      await candidatesPage.moveTo(name, stage);
      await expect(candidatesPage.stage(name)).toHaveText(stage);
    }
  });

  test('rejected candidate has no further actions', async ({ candidatesPage }) => {
    const name = unique('Omar');
    await candidatesPage.addCandidate(name, uniqueEmail(), JOB);
    await candidatesPage.moveTo(name, 'Rejected');
    await expect(candidatesPage.stage(name)).toHaveText('Rejected');
    await expect(candidatesPage.row(name).getByRole('button')).toHaveCount(0);
  });

  test('invalid email is refused', async ({ candidatesPage }) => {
    const name = unique('Sara');
    await candidatesPage.addCandidate(name, 'not-an-email', JOB);
    await expect(candidatesPage.error).toHaveText('A valid email is required');
    await expect(candidatesPage.row(name)).toHaveCount(0);
  });

  test('same candidate cannot apply twice for one job', async ({ candidatesPage }) => {
    const name = unique('Ali');
    const email = uniqueEmail();
    await candidatesPage.addCandidate(name, email, JOB);
    await expect(candidatesPage.row(name)).toHaveCount(1);
    await candidatesPage.addCandidate(name, email, JOB);
    await expect(candidatesPage.error).toHaveText('This candidate already applied for this job');
    await expect(candidatesPage.row(name)).toHaveCount(1);
  });
});
