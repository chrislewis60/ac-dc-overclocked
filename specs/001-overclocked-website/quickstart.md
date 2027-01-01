# Quickstart: check that the Overclocked website works

This guide distinguishes what works now from planned scenarios. The homepage, mailing list,
local admin sign-in, show and album editing, subscriber export and deletion are implemented.
Ticket purchasing, door check-in, AI chat and the promotion features are not implemented yet;
scenarios 2 to 8 are design targets, not runnable acceptance checks. Stripe and Azure OpenAI are
not enabled by the local defaults.

## What you need

- Node.js 24
- For scenario 7: a free Stripe account in test mode
- For scenario 8: an Azure OpenAI resource with a model deployed

Scenarios 1 to 6 need no accounts, keys or internet connection after installation.

## Set up

```powershell
npm install
npm run env:init
npm run db:migrate
npm run db:seed
npm run admin:create -- --email you@example.com
npm run dev
```

`env:init` creates `.env` once with independent local secrets; it refuses to overwrite an existing file. The defaults use fake payments and chat. The seed data is synthetic: four mock-up albums and six shows, clearly labelled as sample content. Open `http://localhost:5173`. Emails appear as files in `.data/outbox`.

## Admin workflow available today

1. Create the local admin account with `npm run admin:create -- --email you@example.com`.
   The password prompt is hidden; no admin account is created through the website.
2. Start the app and open `http://localhost:5173/admin`.
3. Sign in, then use **Shows** to create or edit shows and ticket types. Keep a show as a draft
   until its details are ready; published shows appear on the public tour.
4. Use **Albums** to manage release details and publication state.
5. Use **Subscribers** to download a CSV of active subscribers or delete an address's subscription
   data. Deletion retains a keyed suppression hash and reports any sales records that must remain.
6. Sign out when finished. Admin sessions expire after 30 minutes idle or 12 hours total.

The admin interface currently edits shows, ticket types and albums only. It does not yet provide
order management, refunds, check-in or promotion settings.

## Automated checks

```powershell
npm run check
npm run test:e2e
```

`check` runs type checking, linting, and unit and API tests. `test:e2e` runs the browser journeys and accessibility checks. Expect every test to pass. Report any that are skipped.
The browser-test setup creates and removes a unique synthetic database with a test-only admin;
it does not use the local `.data/overclocked.sqlite` database.

## GitHub automations

- On pull requests and pushes to `main` or `master`, CI builds the app, runs checks and browser
  accessibility tests, audits dependencies and saves a Lighthouse report for 30 days. Lighthouse
  is informational: no performance score is currently enforced.
- On pull requests, visual comparison renders the base commit and the proposed change on the
  same Linux runner using synthetic sample content. Review the `visual-comparison` artifact
  when it fails; intentional visual changes need review as well. A change to the test harness,
  browser version or seed format can also require investigation.
- Every day at 03:17 UTC, and on manual request through **Actions → Daily site recording → Run
  workflow**, the demo records the public homepage, tour, band, albums and sample mailing-list
  interaction. Download the WebM from that run's `site-demo` artifact. It is retained for up to
  90 days, subject to repository settings. Scheduled runs can be delayed or disabled by GitHub.
  The recording uses a fresh synthetic database and a mocked sign-up; it does not show real
  ticket purchasing, which is not yet implemented.
- Dependabot proposes weekly npm and GitHub Actions updates. Review and test its pull requests;
  they are not merged automatically.

To make a recording or Lighthouse report locally, close any active browser-test run first:

```powershell
npm run build --workspace @overclocked/shared
$env:AUTOMATION_MODE = 'demo'
npm run test:e2e
Remove-Item Env:\AUTOMATION_MODE
npm run build
npm run lighthouse
```

The recording is under `test-results`; Lighthouse reports are under `.lighthouseci`. Both
commands use synthetic sample content and fake integrations. Do not copy `.env` or private data
into workflow artifacts. If an interrupted test leaves `.data/e2e-current`, first confirm that no
test is running; inspect the named test database before removing that pointer and its matching
database files. Never remove the normal local database.

## Scenarios

Rules and field details are in the [data model](data-model.md), [API contract](contracts/openapi.yaml), [chat contract](contracts/chat.md) and [page contract](contracts/pages.md).

### 1. Join and leave the mailing list

1. Join from the homepage, then open the newest file in `.data/outbox` and follow its link.
2. Join again with the same address.
3. Use the unsubscribe link.

**Expect**: the same on-screen message both times. The admin total rises by one, then falls by one.

### 2. Buy tickets with the built-in fake payment

1. Buy two tickets for Glasgow and approve the fake payment.
2. Repeat, but close the browser on the payment page after approving.
3. Repeat, but cancel.

**Expect**: the first two orders each produce tickets and one email. The third releases its tickets.

### 3. No overselling

```powershell
npm test -- oversell
```

**Expect**: 200 simultaneous attempts on 50 tickets sell exactly 50.

### 4. Admit a ticket

1. Sign in at `/admin`, choose the show and enter a ticket code from scenario 2.
2. Enter it again, then try it against a different show.

**Expect**: admitted, already admitted with a time, then wrong show.

### 5. Pre-sale, city vote and street team

1. Create a show with a pre-sale and send codes. Buy with a code, then try it again.
2. Vote for one city and confirm, then vote for another and confirm.
3. Join through a subscriber's street team link and confirm.

**Expect**: the second use of the code is refused, the vote moves, and the street team count rises by one.

### 6. Setlist vote

Open voting for a show in admin, vote from a ticket, change it, then finish voting.

**Expect**: one vote per ticket, no changes after it finishes, and the result shown on the ticket.

### 7. Real Stripe test payment

1. Set `PAYMENTS=stripe` and a test secret key in `.env`. The app must refuse to start with a live key.
2. Buy a ticket with card `4242 4242 4242 4242`, any future expiry date and any security code.
3. Optional: install the Stripe command-line tool to forward webhooks to `/api/webhooks/stripe`, then repeat and close the browser after paying.

4. With the command-line tool running, refund an order in full from the Stripe test dashboard.

**Expect**: tickets are issued once each time, the refunded order's tickets become void, and the test mode notice is visible throughout.

### 8. Real AI chat

1. Set `CHAT=azure`, the endpoint and the deployment name in `.env`. Sign in with `az login`, or set a key.
2. Ask who plays drums, whether Manchester is sold out, and something the facts do not cover.
3. Run `npm run chat:evaluate`.

**Expect**: correct answers, an honest "I don't know", and an evaluation result at or above the agreed pass mark. **This uses paid Azure services.**

## By hand

- Complete scenarios 1, 2 and 4 using only the keyboard.
- Try the homepage, ticket purchase and chat with a screen reader.
- Check the homepage against mock-up 9A at 320, 390, 768 and 1280 pixels wide.
- Scan a ticket with a real phone. It must be able to reach your machine over the local network.
