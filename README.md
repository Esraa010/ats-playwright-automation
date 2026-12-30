# ATS Playwright Automation

![Tests](https://github.com/YOUR_USERNAME/ats-playwright-automation/actions/workflows/tests.yml/badge.svg)

UI and API tests for a small demo Applicant Tracking System (ATS), written with Playwright and TypeScript. The demo app is included, so the tests need no external site or real account.

This is a personal practice project. It contains no code or data from any employer.

## Run it

You need Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium
npm test
npm run report
```

Playwright starts the demo app by itself. To browse the app, run `npm run app`, open http://localhost:4173 and sign in with `recruiter@example.com` / `demo-pass-123`.

| Command | What it runs |
|---|---|
| `npm test` | All tests |
| `npm run test:ui` | UI tests |
| `npm run test:api` | API tests |
| `npm run test:smoke` | Critical paths only |
| `npm run test:headed` | UI tests in a visible browser |

## What is covered

- **Login:** valid and invalid sign-in, protected pages, sign out
- **Jobs:** create, required fields, search
- **Candidates:** full pipeline from Applied to Hired, rejection, invalid email, duplicate application
- **API:** authentication, job creation, validation, pipeline rules

## Structure

```
app/        Demo ATS (Node.js, no dependencies)
pages/      Page objects
fixtures/   Shared test setup and test data
tests/ui/   Browser tests
tests/api/  API tests
```

## Design choices

- **Page Object Model:** a UI change is fixed in one place.
- **Saved session:** sign-in runs once, and the other UI tests reuse it.
- **Unique test data:** tests can run in parallel without affecting each other.
- **Role and label locators:** tests find elements the way users do.
- **Traces and screenshots on failure:** failed CI runs can be debugged from the report.
