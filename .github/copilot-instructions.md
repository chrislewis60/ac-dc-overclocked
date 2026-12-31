# Overclocked website: Copilot instructions

## Project context

- This is a local-first TypeScript workspace for the Overclocked band website.
- `apps/web` is the React/Vite site, `apps/api` is the Express API and
  `packages/shared` contains validation rules and types shared by both.
- SQLite persistence, Stripe test checkout and Azure OpenAI are optional integrations.
  Local development and automated tests must work offline with fakes.
- The starting UI is the Blackout mock-up at `mockups/blackout.html`. Treat sample
  albums, dates, venues, prices and band facts as fictional until replaced by the owner.
- The prototype is not production-ready. Do not enable live payments or connect paid
  AI services without explicit authorisation and configured safeguards.
- Consult `specs/001-overclocked-website/`, the relevant ADRs in `docs/adr/` and the
  applicable standards in `.github/standards/` before changing behaviour.

## Working practices

- Follow `.specify/memory/constitution.md`: tests first, verify new tests fail, then
  implement. User approval of test specifications is not required.
- Make focused changes, preserve existing behaviour, use UK English in prose and
  user-facing text, and update directly affected contracts and guides.
- Treat user input, stored content, prompts and external responses as untrusted. Validate
  them at trust boundaries, enforce authorisation on the server and use synthetic test data.
- Never commit secrets. Keep card data on Stripe-hosted pages. Do not log subscriber email,
  order data, session tokens, ticket codes or AI message text.
- Keep AI access to published band information only. The chat must have no access to
  subscriber, order or admin data and no write capability. Keep it off unless configured.
- Preserve accessibility: semantic controls, keyboard operation, visible focus, accessible
  loading/empty/error states and reduced-motion support.
- Do not invent approval, security, privacy, legal or live-integration evidence. Record
  skipped checks and open release requirements.

## Validation

- `npm run check` runs type-checking, linting and unit/API tests.
- `npm run test:e2e` runs Playwright browser journeys; it may need a local browser install.
- Use the smallest relevant test first, then run broader checks for the completed phase.
- Stripe and Azure tests using real services are separate from offline tests and require
  explicit authorisation, credentials and suitable test resources.
