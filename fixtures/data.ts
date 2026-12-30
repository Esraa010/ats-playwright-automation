import { randomUUID } from 'node:crypto';

// Public credentials of the local demo app. Real credentials belong in environment variables.
export const demoUser = { email: 'recruiter@example.com', password: 'demo-pass-123' };

/** Unique values keep parallel tests independent of each other. */
export const unique = (label: string) => `${label} ${randomUUID().slice(0, 8)}`;
export const uniqueEmail = () => `candidate-${randomUUID().slice(0, 8)}@example.com`;
