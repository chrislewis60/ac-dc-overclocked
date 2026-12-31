# Tasks: Overclocked band website

**Input**: Design documents from `/specs/001-overclocked-website/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Required. The constitution asks for failing tests, then code. The owner does not need to approve them first.

**Organisation**: Grouped by user story. Story 3 has two parts, because door check-in needs tickets from story 2. This follows the delivery order in the plan.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run at the same time as neighbouring [P] tasks, because it uses different files and needs no unfinished task
- **[Story]**: the user story it belongs to
- Codes such as FR-020 and SC-002 refer to [spec.md](spec.md)
- Field rules are not repeated here. `data-model.md` followed by `table.field` points to the rule to apply

## Before you start

These need the product owner:

- ~~**Agree the proposed targets** (Q-06).~~ Agreed on 2026-12-31.
- **Resolve the blocked `npx` command.** The Node version manager reported that its script changed after it was trusted. Check why before trusting it again, because installing packages relies on the same tools.
- ~~**Work on a branch** named `001-overclocked-website`.~~ Created on 2026-12-31.

---

## Phase 1: Setup

**Purpose**: An empty project that installs, builds and checks itself.

- [x] T001 Create the npm workspace: `package.json` with the commands named in `quickstart.md`, `.gitignore` (excluding `.env`, `.data/`, `node_modules/`, build and test output), `.nvmrc` and a commented `.env.example`
- [x] T002 Create `tsconfig.base.json`, and `package.json` and `tsconfig.json` in each of `apps/api/`, `apps/web/` and `packages/shared/`, using the versions in `plan.md`
- [x] T003 Prove the database driver works on this machine with `apps/api/tests/db/driver.test.ts`: open a temporary file and complete a write transaction. If it will not install, use the fallback in `research.md` R-04 and record it in a new decision record that replaces ADR 0002
- [x] T004 [P] Configure linting and formatting in `eslint.config.js` and `.prettierrc.json`
- [x] T005 [P] Configure unit, API and component tests in `vitest.config.ts`
- [x] T006 [P] Configure browser tests in `playwright.config.ts`, using fakes and a temporary database, with an axe helper in `tests/e2e/support/accessibility.ts`
- [x] T007 [P] Create `apps/web/index.html` and `apps/web/vite.config.ts`, passing `/api` through to the API in development
- [x] T008 [P] Replace `.github/workflows/ggb-ai-factory-ci.yml` with `.github/workflows/ci.yml`, running `check`, `test:e2e` and a dependency vulnerability check on pull requests and `master`
- [x] T009 [P] With the owner's agreement, replace the GGB AI Factory project details in `.github/copilot-instructions.md` with this project's

**Checkpoint**: `npm run check` passes on an empty project.

---

## Phase 2: Foundational

**Purpose**: Shared parts that every story needs. **No story can start until this is finished.**

### Tests first

- [x] T010 [P] Write failing settings tests in `apps/api/tests/config.test.ts`: missing secrets and live Stripe keys stop start-up, fakes are the default, and the local cookie exception is refused in production
- [x] T011 [P] Write failing migration tests in `apps/api/tests/db/migrate.test.ts`: files run once, in order, and a failed file changes nothing
- [x] T012 [P] Write failing HTTP tests in `apps/api/tests/http/app.test.ts`: health check, problem details with request ID, unknown fields rejected, cross-site changes refused, security headers, rate limits, and no personal data or tokens in logs
- [x] T013 [P] Write failing token tests in `apps/api/tests/http/signedTokens.test.ts`: wrong purpose, expired, altered, and signed with the previous secret
- [x] T014 [P] Write failing email queue tests in `apps/api/tests/email/queue.test.ts`: queued with its change or not at all, retried with increasing delays, and marked failed after the last attempt
- [x] T015 [P] Write a failing browser smoke test in `tests/e2e/smoke.spec.ts`: page loads, skip link works and axe finds no serious problems

### Implementation

- [x] T016 [P] Create the contract test helper `apps/api/tests/support/contract.ts`, which checks responses against `contracts/openapi.yaml`. Add `ajv` and `yaml` as development dependencies only
- [x] T017 [P] Create shared rules for problem details, email addresses and `email_key` in `packages/shared/src/common.ts`
- [x] T018 [P] Implement settings and start-up checks in `apps/api/src/config.ts`
- [x] T019 [P] Implement the clock and its fake in `apps/api/src/services/clock.ts`
- [x] T020 [P] Implement structured logging with redaction in `apps/api/src/http/logger.ts`
- [x] T021 [P] Implement signed tokens in `apps/api/src/http/signedTokens.ts`, following ADR 0005
- [x] T022 Implement the database connection and migration runner in `apps/api/src/db/database.ts` and `apps/api/src/db/migrate.ts`
- [x] T023 Implement validation, errors, same-origin checks and rate limits in `apps/api/src/http/validate.ts`, `errors.ts`, `sameOrigin.ts` and `rateLimits.ts` in the same folder
- [x] T024 Assemble the app, security headers and `GET /health` in `apps/api/src/http/app.ts` and `apps/api/src/server.ts`
- [x] T025 Implement the email queue in `apps/api/src/db/migrations/001_email_queue.sql` and `apps/api/src/email/queue.ts`, with the file-writing sender and its fake in `apps/api/src/services/email.ts`. Store references and never message content (data-model.md `email_queue.entity_id`)
- [x] T026 Implement the background loop in `apps/api/src/jobs.ts`, starting with email sending and stopping cleanly on shutdown
- [x] T027 [P] Create `scripts/build-images.mjs` to turn `assets/images/` into AVIF and WebP sizes in `apps/web/public/images/`
- [x] T028 [P] Carry the Blackout styles from `mockups/base.css`, `modern.css`, `mono.css` and `blackout.html` into `apps/web/src/styles/`, with the Archivo font and its licence in `apps/web/public/fonts/`
- [x] T029 Build the page frame, routes, error page and typed API client in `apps/web/src/App.tsx`, `apps/web/src/components/Layout.tsx` and `apps/web/src/api/client.ts`

**Checkpoint**: The smoke test and health check pass locally and in the build check.

---

## Phase 3: User Story 1 - Discover the band and join the mailing list (Priority: P1) 🎯 MVP

**Goal**: The Blackout homepage with real data behind it, and a mailing list with confirmed consent.

**Independent Test**: Quickstart scenario 1. Read the homepage, join, confirm from the email, then unsubscribe.

### Tests first

- [x] T030 [P] [US1] Write failing sale state tests in `apps/api/tests/content/saleState.test.ts`: every state in the contract, exact opening moments and a clock change
- [x] T031 [P] [US1] Write failing API tests for `GET /site` and `GET /shows/{slug}` in `apps/api/tests/content/site.test.ts`: matches the contract, hides drafts and handles no shows
- [x] T032 [P] [US1] Write failing mailing list API tests in `apps/api/tests/subscribers/subscribers.test.ts`: identical reply for known and new addresses, consent recorded, confirm and unsubscribe safe to repeat, expired link, and suppression (FR-010 to FR-013, SC-008)
- [ ] T033 [P] [US1] Write failing page details tests in `apps/api/tests/http/pageDetails.test.ts`: title, description, share image, event data and escaped text (FR-003)
- [x] T034 [P] [US1] Write failing component tests in `apps/web/tests/HomePage.test.tsx` and `apps/web/tests/SignUpForm.test.tsx`, covering the Tour and Forms states in `contracts/pages.md`
- [x] T035 [P] [US1] Write failing browser journeys in `tests/e2e/homepage.spec.ts` and `tests/e2e/mailing-list.spec.ts`, including keyboard use, 320 pixels wide and no tracking cookies (FR-002, FR-004)

### Implementation

- [x] T036 [P] [US1] Create `apps/api/src/db/migrations/002_content.sql` for shows, ticket types and albums. Apply data-model.md `shows.slug`, data-model.md `shows.city`, data-model.md `shows.country`, data-model.md `shows.venue`, data-model.md `shows.currency`, data-model.md `shows.status`, data-model.md `ticket_types.name`, data-model.md `ticket_types.price_minor`, data-model.md `ticket_types.capacity`, data-model.md `ticket_types.max_per_order` and data-model.md `albums.listen_url`
- [x] T037 [P] [US1] Create `apps/api/src/db/migrations/003_subscribers.sql` for subscribers and suppressed emails. Apply data-model.md `subscribers.email_key`, data-model.md `subscribers.status`, data-model.md `subscribers.source`, data-model.md `subscribers.referral_code`, data-model.md `subscribers.referred_by` and data-model.md `suppressed_emails.email_hash`
- [x] T038 [P] [US1] Create shared content and sign-up rules in `packages/shared/src/content.ts` and `packages/shared/src/subscribers.ts`
- [x] T039 [US1] Implement sale state and content reading in `apps/api/src/content/saleState.ts` and `apps/api/src/content/content.ts`
- [x] T040 [US1] Implement `GET /site` and `GET /shows/{slug}` in `apps/api/src/content/routes.ts`
- [x] T041 [US1] Implement joining, confirming, unsubscribing and suppression in `apps/api/src/subscribers/subscribers.ts`, with the confirmation email in `apps/api/src/email/templates/confirmSubscriber.ts`
- [x] T042 [US1] Implement the three subscriber endpoints with rate limits in `apps/api/src/subscribers/routes.ts`
- [x] T043 [P] [US1] Create sample content marked as sample in `scripts/seed.ts`, using the mock-up's albums and shows
- [ ] T044 [US1] Serve the built site with page details and event data from `apps/api/src/http/pageDetails.ts`
- [x] T045 [P] [US1] Build the hero, tour, live photo, band story and albums sections in `apps/web/src/components/home/`
- [x] T046 [P] [US1] Build the sign-up form in `apps/web/src/components/SignUpForm.tsx`, with unticked consent and campaign source
- [x] T047 [P] [US1] Build the email action pages in `apps/web/src/pages/ConfirmPage.tsx` and `apps/web/src/pages/UnsubscribePage.tsx`, each needing a button press
- [x] T048 [P] [US1] Build the privacy page in `apps/web/src/pages/PrivacyPage.tsx`, with owner-supplied text clearly marked as missing
- [x] T049 [US1] Assemble the homepage in `apps/web/src/pages/HomePage.tsx` and compare it with `mockups/blackout.html` at 320, 390, 768 and 1280 pixels (FR-001)

**Checkpoint**: Quickstart scenario 1 passes. This could launch as a promotional site once the public launch items in the plan are settled.

---

## Phase 4: User Story 3, part 1 - Run the site (Priority: P1)

**Goal**: Admins sign in, manage shows and albums, and look after subscriber data.

**Independent Test**: Sign in, create a show with two ticket types, publish it and see it on the homepage. Export subscribers and find the export in the audit log.

### Tests first

- [x] T050 [P] [US3] Write failing sign-in tests in `apps/api/tests/admin/session.test.ts`: same reply for an unknown email and wrong password, rate limit, cookie settings, idle and total expiry, sign-out and disabled admins
- [x] T051 [P] [US3] Write a failing access test in `apps/api/tests/admin/access.test.ts` that reads every admin route from `contracts/openapi.yaml` and expects 401 without a session (FR-030)
- [x] T052 [P] [US3] Write failing content tests in `apps/api/tests/admin/content.test.ts`: valid and invalid shows, ticket types and albums, refused deletion of items in use, and audit entries (FR-031, FR-034)
- [x] T053 [P] [US3] Write failing subscriber data tests in `apps/api/tests/admin/people.test.ts`: active subscribers only, escaped spreadsheet formulas, deletion with suppression, and audit entries (FR-033)
- [x] T054 [P] [US3] Write a failing browser journey in `tests/e2e/admin-content.spec.ts`: keyboard sign-in, create and publish a show, and session ended state

### Implementation

- [x] T055 [P] [US3] Create `apps/api/src/db/migrations/004_admin.sql` for admins, sessions and the audit log. Apply data-model.md `admins.email_key`, data-model.md `admin_sessions.token_hash`, data-model.md `admin_sessions.last_seen_at` and data-model.md `admin_sessions.expires_at`, and block changes to rows covered by data-model.md `audit_log.action`
- [x] T056 [US3] Implement password hashing, sessions and the admin check in `apps/api/src/admin/passwords.ts` and `apps/api/src/admin/sessions.ts`, following ADR 0005
- [x] T057 [US3] Create the add-an-admin command in `scripts/create-admin.ts`, reading the password from a hidden prompt
- [x] T058 [US3] Implement the audit log in `apps/api/src/admin/audit.ts`
- [x] T059 [US3] Implement the content editor for shows, ticket types and albums in `apps/api/src/admin/collections.ts`. Also check data-model.md `shows.starts_at_local`, data-model.md `shows.doors_at_local`, data-model.md `shows.time_zone`, data-model.md `shows.general_sale_at` and data-model.md `shows.presale_at`
- [x] T060 [US3] Implement subscriber export and personal data deletion in `apps/api/src/admin/people.ts`
- [x] T061 [US3] Implement the session, content, people and summary endpoints in `apps/api/src/admin/routes.ts`, with sign-up totals by source in `apps/api/src/admin/summary.ts`
- [x] T062 [P] [US3] Build sign-in and the admin frame in `apps/web/src/admin/SignInPage.tsx` and `apps/web/src/admin/AdminLayout.tsx`, loaded separately from the public site
- [x] T063 [P] [US3] Build the dashboard in `apps/web/src/admin/DashboardPage.tsx`
- [x] T064 [P] [US3] Build the content lists and forms in `apps/web/src/admin/content/`, with the Admin list states in `contracts/pages.md`
- [x] T065 [P] [US3] Build subscriber export and deletion in `apps/web/src/admin/PeoplePage.tsx`, confirming before deletion

**Checkpoint**: An admin can create a show and see it on the homepage without a developer.

---

## Phase 5: User Story 2 - Buy tickets (Priority: P1)

**Goal**: Fans hold, pay for and receive tickets, with no overselling.

**Independent Test**: Quickstart scenarios 2 and 3 using seeded shows. Admin features are not needed.

### Tests first

- [ ] T066 [P] [US2] Write a failing oversell test in `apps/api/tests/tickets/oversell.test.ts`: 200 simultaneous attempts on 50 tickets sell exactly 50 (FR-020, SC-002)
- [ ] T067 [P] [US2] Write failing order tests in `apps/api/tests/tickets/orders.test.ts`: prices from the database only, per-order limit, not on sale, sold out, changed terms, and Stripe unavailable (FR-021, FR-025)
- [ ] T068 [P] [US2] Write failing issuing tests in `apps/api/tests/tickets/fulfilment.test.ts`: webhook, return page and background check together issue one set and one email, buyer never returns, late payment is flagged, and email has no marketing (FR-023, FR-024, SC-003)
- [ ] T069 [P] [US2] Write failing release and refund tests in `apps/api/tests/tickets/holds.test.ts`: cancel, expire, cancel after paying, Stripe unreachable keeps the hold, and full and partial refunds
- [ ] T070 [P] [US2] Write failing webhook tests in `apps/api/tests/tickets/webhook.test.ts`: bad signature, repeated event and unknown event
- [ ] T071 [P] [US2] Write failing component tests in `apps/web/tests/TicketChooser.test.tsx` and `apps/web/tests/OrderPage.test.tsx`, covering the Ticket choice and Order states in `contracts/pages.md`
- [ ] T072 [P] [US2] Write a failing browser journey in `tests/e2e/buy-tickets.spec.ts`: buy, cancel, sold out, keyboard only and test mode notice (FR-026)

### Implementation

- [ ] T073 [P] [US2] Create `apps/api/src/db/migrations/005_ticketing.sql` for orders, order items, tickets and Stripe events. Apply data-model.md `orders.buyer_name`, data-model.md `orders.buyer_email`, data-model.md `orders.status`, data-model.md `orders.stripe_session_id`, data-model.md `order_items.quantity`, data-model.md `tickets.status`, data-model.md `tickets.admitted_at`, data-model.md `tickets.admitted_by` and data-model.md `stripe_events.event_id`
- [ ] T074 [P] [US2] Create shared order rules in `packages/shared/src/orders.ts`
- [ ] T075 [P] [US2] Implement the payment interface, Stripe version and fake payment page in `apps/api/src/services/payments.ts`, `stripePayments.ts` and `fakePayments.ts` in the same folder. Card details go only to Stripe (FR-022)
- [ ] T076 [US2] Implement availability and holds in `apps/api/src/tickets/holds.ts`. Set data-model.md `orders.hold_expires_at`, data-model.md `orders.total_minor`, data-model.md `orders.currency` and data-model.md `order_items.unit_price_minor` on the server
- [ ] T077 [US2] Implement the repeat-safe issue tickets function, refunds and data-model.md `orders.attention_reason` in `apps/api/src/tickets/fulfilment.ts`
- [ ] T078 [US2] Create the ticket email in `apps/api/src/email/templates/tickets.ts`
- [ ] T079 [US2] Implement the order endpoints in `apps/api/src/tickets/routes.ts`, and the webhook using the raw request body in `apps/api/src/tickets/webhook.ts`
- [ ] T080 [US2] Add the unfinished payment check to `apps/api/src/jobs.ts`
- [ ] T081 [US2] Use live availability in `apps/api/src/content/saleState.ts` and `apps/api/src/content/content.ts`
- [ ] T082 [US2] Refuse a lower data-model.md `ticket_types.capacity` than sold plus held, and a changed data-model.md `shows.currency` once ordered, in `apps/api/src/admin/collections.ts`
- [ ] T083 [P] [US2] Build ticket choice in `apps/web/src/components/TicketChooser.tsx` and the show page in `apps/web/src/pages/ShowPage.tsx`, with total, seller and refund terms before payment
- [ ] T084 [P] [US2] Build the order page in `apps/web/src/pages/OrderPage.tsx`, keeping the order token in session storage
- [ ] T085 [P] [US2] Build the ticket page with its QR code in `apps/web/src/pages/TicketPage.tsx`
- [ ] T086 [P] [US2] Build the terms page in `apps/web/src/pages/TermsPage.tsx`, with owner-supplied text clearly marked as missing (Q-01)
- [ ] T087 [US2] Complete quickstart scenario 7 with a Stripe test account and record any difference from the fake in `apps/api/src/services/fakePayments.ts`

**Checkpoint**: Quickstart scenarios 2, 3 and 7 pass.

---

## Phase 6: User Story 3, part 2 - Check tickets at the door (Priority: P1)

**Goal**: Staff admit each ticket once and can see orders that need help.

**Independent Test**: Quickstart scenario 4.

### Tests first

- [ ] T088 [P] [US3] Write failing check-in tests in `apps/api/tests/admin/checkIn.test.ts`: every result in the contract, cancelled show, and two scans at once admit once
- [ ] T089 [P] [US3] Write failing order list tests in `apps/api/tests/admin/orders.test.ts`: filters, paging, orders needing attention and failed emails (FR-032)
- [ ] T090 [P] [US3] Write a failing browser journey in `tests/e2e/check-in.spec.ts`: scan link, typed code, wrong show, signed out and offline

### Implementation

- [ ] T091 [US3] Implement check-in in `apps/api/src/tickets/checkIn.ts`, setting data-model.md `tickets.admitted_at` and data-model.md `tickets.admitted_by` in one step
- [ ] T092 [US3] Implement the order list in `apps/api/src/admin/orders.ts`, and add sales, orders needing attention and failed emails to `apps/api/src/admin/summary.ts`
- [ ] T093 [US3] Add the check-in and order endpoints to `apps/api/src/admin/routes.ts`
- [ ] T094 [P] [US3] Build door check-in in `apps/web/src/admin/CheckInPage.tsx`, following `contracts/pages.md`
- [ ] T095 [P] [US3] Build the orders page in `apps/web/src/admin/OrdersPage.tsx`, with a printable guest list

**Checkpoint**: Quickstart scenario 4 passes, including one scan from a real phone.

---

## Phase 7: User Story 4 - Chat with an AI about the band (Priority: P2)

**Goal**: The Roadie answers questions using published band information.

**Independent Test**: Quickstart scenario 8. The fake covers everything except answer quality.

### Tests first

- [ ] T096 [P] [US4] Write failing instruction tests in `apps/api/tests/chat/prompt.test.ts`: published information only, data kept apart from instructions, and no subscriber or order data (FR-041, FR-042)
- [ ] T097 [P] [US4] Write failing reply tests in `apps/api/tests/chat/reply.test.ts`: wrong shape, too long, links, HTML and actions for unpublished items are all refused
- [ ] T098 [P] [US4] Write failing chat API tests in `apps/api/tests/chat/routes.test.ts`: limits, off switch, timeout, service failure, and no message text in logs or storage (FR-043, FR-044)
- [ ] T099 [P] [US4] Write failing component tests in `apps/web/tests/ChatPanel.test.tsx`: AI label first, focus, announcements and every Chat state in `contracts/pages.md` (FR-040)
- [ ] T100 [P] [US4] Write a failing browser journey in `tests/e2e/chat.spec.ts`: ask, open tickets from a reply, Escape, and site works when chat fails
- [ ] T101 [P] [US4] Write the evaluation questions in `apps/api/evaluations/chat/questions.json`, meeting the group sizes in `contracts/chat.md` (FR-045)

### Implementation

- [ ] T102 [P] [US4] Create `apps/api/src/db/migrations/006_chat.sql` for band facts, chat usage and settings. Apply data-model.md `band_facts.text`
- [ ] T103 [P] [US4] Create shared chat rules in `packages/shared/src/chat.ts`
- [ ] T104 [P] [US4] Implement the AI interface, Azure OpenAI version with `store: false`, and fake in `apps/api/src/services/chatModel.ts`, `azureChatModel.ts` and `fakeChatModel.ts` in the same folder
- [ ] T105 [US4] Write versioned instructions and combine them with published information in `apps/api/src/chat/prompt.ts`
- [ ] T106 [US4] Implement reply checks in `apps/api/src/chat/reply.ts`
- [ ] T107 [US4] Implement limits, the off switch and usage records in `apps/api/src/chat/limits.ts`
- [ ] T108 [US4] Implement `POST /chat` in `apps/api/src/chat/routes.ts`
- [ ] T109 [US4] Add band facts to `apps/api/src/admin/collections.ts`, the settings endpoint to `apps/api/src/admin/routes.ts` and sample facts to `scripts/seed.ts`
- [ ] T110 [P] [US4] Build the chat button and panel in `apps/web/src/components/chat/`
- [ ] T111 [P] [US4] Build band facts and the chat switch in `apps/web/src/admin/ChatSettingsPage.tsx`
- [ ] T112 [US4] Create the evaluation command in `apps/api/evaluations/chat/evaluate.ts`, reporting results by group with the model, deployment and prompt version
- [ ] T113 [US4] With the owner's approval to spend, set an Azure spending alert, run `apps/api/evaluations/chat/evaluate.ts` against the real model and have a person review every reply (Q-04, SC-006)

**Checkpoint**: The evaluation meets the agreed pass mark. Until then, keep the chat switched off in public.

---

## Phase 8: User Story 5 - Early tickets for the mailing list (Priority: P2)

**Goal**: Confirmed subscribers buy before general sale with a personal code.

**Independent Test**: Quickstart scenario 5, step 1.

### Tests first

- [ ] T114 [P] [US5] Write failing pre-sale tests in `apps/api/tests/promotion/presale.test.ts`: active subscribers only, repeat sending creates no duplicates, used, unknown and wrong-show codes, code freed when an order expires, two orders at once, and no email to anyone who unsubscribed after it was queued (FR-050, SC-008)
- [ ] T115 [P] [US5] Write a failing browser journey in `tests/e2e/presale.spec.ts`: refused without a code, accepted with one, and not needed after general sale opens

### Implementation

- [ ] T116 [US5] Create `apps/api/src/db/migrations/007_presale.sql`. Apply data-model.md `presale_codes.code`, data-model.md `presale_codes.order_id` and data-model.md `orders.presale_code_id`
- [ ] T117 [US5] Implement creating, sending and checking codes in `apps/api/src/promotion/presale.ts`, with the email and its unsubscribe link in `apps/api/src/email/templates/presale.ts`
- [ ] T118 [US5] Require a code during pre-sale in `apps/api/src/tickets/holds.ts`
- [ ] T119 [US5] Add the send codes endpoint to `apps/api/src/admin/routes.ts`
- [ ] T120 [P] [US5] Add code entry to `apps/web/src/components/TicketChooser.tsx`
- [ ] T121 [P] [US5] Add sending codes, with the number of people who will be emailed, to the show form in `apps/web/src/admin/content/`

**Checkpoint**: A code works once, for one show, before general sale.

---

## Phase 9: User Story 6 - Bring us to your city (Priority: P2)

**Goal**: Fans vote for the next city and see public totals.

**Independent Test**: Quickstart scenario 5, step 2. This does not need tickets.

### Tests first

- [ ] T122 [P] [US6] Write failing vote tests in `apps/api/tests/promotion/cityVotes.test.ts`: counted only when confirmed, moved rather than doubled, marketing consent kept separate, hidden and booked cities, and rate limit (FR-051)
- [ ] T123 [P] [US6] Write a failing browser journey in `tests/e2e/city-vote.spec.ts`: vote, confirm and see the total rise

### Implementation

- [ ] T124 [US6] Create `apps/api/src/db/migrations/008_city_votes.sql`. Apply data-model.md `cities.status`, data-model.md `cities.show_id`, data-model.md `city_votes.email_key` and data-model.md `city_votes.status`
- [ ] T125 [US6] Implement voting in `apps/api/src/promotion/cityVotes.ts`, with the email in `apps/api/src/email/templates/confirmCityVote.ts`
- [ ] T126 [US6] Implement the vote endpoints in `apps/api/src/promotion/routes.ts` and add totals to `apps/api/src/content/content.ts`
- [ ] T127 [US6] Add cities to `apps/api/src/admin/collections.ts`, city votes to deletion in `apps/api/src/admin/people.ts` and sample cities to `scripts/seed.ts`
- [ ] T128 [P] [US6] Build the vote section in `apps/web/src/components/home/CityVote.tsx` and use it when there are no shows
- [ ] T129 [P] [US6] Handle vote confirmation in `apps/web/src/pages/ConfirmPage.tsx`
- [ ] T130 [P] [US6] Add cities to the admin content pages in `apps/web/src/admin/content/`

**Checkpoint**: One confirmed vote per address, with correct public totals.

---

## Phase 10: User Story 7 - Join the street team (Priority: P3)

**Goal**: Subscribers share a link and earn rewards for confirmed joins.

**Independent Test**: Quickstart scenario 5, step 3.

### Tests first

- [ ] T131 [P] [US7] Write failing street team tests in `apps/api/tests/promotion/streetTeam.test.ts`: confirmed new joins only, no credit for yourself or rejoining, one reward per level, and nobody else identified (FR-052)
- [ ] T132 [P] [US7] Write a failing browser journey in `tests/e2e/street-team.spec.ts`: join through a link, see progress, and find no field for a friend's details (FR-053)

### Implementation

- [ ] T133 [US7] Create `apps/api/src/db/migrations/009_street_team.sql`. Apply data-model.md `reward_levels.joins_required` and data-model.md `rewards.status`
- [ ] T134 [US7] Implement progress and rewards in `apps/api/src/promotion/streetTeam.ts`, called when a subscriber confirms in `apps/api/src/subscribers/subscribers.ts`
- [ ] T135 [US7] Add the street team endpoint to `apps/api/src/promotion/routes.ts` and reward decisions to `apps/api/src/admin/routes.ts`
- [ ] T136 [US7] Add reward levels to `apps/api/src/admin/collections.ts` and rewards to deletion in `apps/api/src/admin/people.ts`
- [ ] T137 [P] [US7] Build the street team page in `apps/web/src/pages/StreetTeamPage.tsx`, with a copy link button and wording that suggests public posts only
- [ ] T138 [P] [US7] Build reward review in `apps/web/src/admin/RewardsPage.tsx`

**Checkpoint**: Counts are correct. Keep the page unlinked until the rewards and marketing rules are checked (Q-03).

---

## Phase 11: User Story 8 - Vote for a song on the night (Priority: P3)

**Goal**: Ticket holders choose one song for their show.

**Independent Test**: Quickstart scenario 6.

### Tests first

- [ ] T139 [P] [US8] Write failing setlist tests in `apps/api/tests/promotion/setlistVotes.test.ts`: one vote per ticket, changing it, voting closed, void ticket, song not offered, and results only when finished (FR-054)
- [ ] T140 [P] [US8] Write a failing browser journey in `tests/e2e/setlist-vote.spec.ts`: vote, change and see the result

### Implementation

- [ ] T141 [US8] Create `apps/api/src/db/migrations/010_setlist.sql` for songs, options and votes. Apply data-model.md `shows.setlist_vote`, data-model.md `setlist_options.song_id`, data-model.md `setlist_votes.ticket_id` and data-model.md `setlist_votes.song_id`
- [ ] T142 [US8] Implement voting in `apps/api/src/promotion/setlistVotes.ts` and its endpoints in `apps/api/src/promotion/routes.ts`
- [ ] T143 [US8] Add songs, a show's song options and voting state to `apps/api/src/admin/collections.ts`, and sample songs to `scripts/seed.ts`
- [ ] T144 [P] [US8] Add the vote to `apps/web/src/pages/TicketPage.tsx`
- [ ] T145 [P] [US8] Add songs and voting controls to the admin content pages in `apps/web/src/admin/content/`

**Checkpoint**: Quickstart scenario 6 passes.

---

## Phase 12: Polish and release checks

**Purpose**: Checks across the whole site.

- [ ] T146 [P] Write `README.md` using the `maintain-readme` skill
- [ ] T147 [P] Write the operator guide `docs/guides/running-a-show.md` using the `maintain-guides` skill: on sale, pre-sale, door check-in, refunds and lost tickets
- [ ] T148 [P] Add a loading test on a slowed mobile connection in `tests/e2e/performance.spec.ts` and fix what misses the agreed target (SC-004)
- [ ] T149 Run the axe checks on every page in `tests/e2e/accessibility.spec.ts`, then complete the keyboard and screen reader checks in `quickstart.md` (SC-005)
- [ ] T150 Review the finished site against the security design in `plan.md`, including dependency and secret scans, and fix or record each finding
- [ ] T151 Check `contracts/openapi.yaml` with a full OpenAPI checker once `npx` is trusted again
- [ ] T152 Time the ticket and add-a-show journeys with someone new to the site, against SC-001 and SC-007 in `spec.md`
- [ ] T153 Run every scenario in `quickstart.md`, and correct the guide where it differs
- [ ] T154 Update the release summary in `CHANGELOG.md`

---

## Dependencies and order

```text
Setup -> Foundational -> US1 (MVP) -> US3 part 1 (admin)
                                       |-> US4 (chat)
                                       |-> US6 (city vote)
                                       |-> US7 (street team)
                                       |-> US2 (tickets) -> US3 part 2 (check-in)
                                                         |-> US5 (pre-sale)
                                                         |-> US8 (setlist vote)
Everything wanted for the release -> Polish
```

- **Foundational** blocks every story.
- **US1** gives the later stories the content, subscribers and confirmation pages they build on.
- **US2** can be tested without admin pages, but one of its tasks changes the admin content editor, so part 1 of US3 comes first.
- **US4, US6 and US7** do not need tickets, so they can come before US2 if priorities change.
- Migrations are numbered in the order above. If stories are reordered, renumber any that have not been released.

Within each story: failing tests, database, rules, endpoints, pages, then the checkpoint.

## Parallel examples

Tasks marked [P] under the same heading can run together.

| Phase      | Can run together                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| US1        | All seven test files. Then the two migrations and shared rules. Then the page sections, sign-up form, email pages and privacy page |
| US3 part 1 | All five test files. Then sign-in, dashboard, content and people pages                                                             |
| US2        | All seven test tasks. Then the migration, shared rules and payment service. Then ticket choice, order, ticket and terms pages      |
| US3 part 2 | All three test files. Then the check-in and orders pages                                                                           |
| US4        | All five test files and the evaluation questions. Then the migration, shared rules and AI service. Then the two pages              |
| US5 to US8 | Each story's test files. Then its public and admin pages                                                                           |

After US3 part 1, US4 can be built alongside US2. They share `apps/api/src/admin/collections.ts`, `apps/api/src/admin/routes.ts` and `scripts/seed.ts`, so combine those changes with care.

## Implementation strategy

1. **MVP**: Setup, Foundational and US1. Stop, try it and show people.
2. **Run it yourselves**: US3 part 1.
3. **Sell tickets**: US2 and US3 part 2. Payments stay in test mode.
4. **Stand out**: US4, US5 and US6, in whichever order suits the next show.
5. **Reward fans**: US7 and US8.

Stop at any checkpoint. Each one leaves a working site. Commit after each task or small group, and do not store progress reports in the repository.

## Notes

- See each test fail for the expected reason before writing the code that makes it pass.
- Use made-up people and addresses in tests and sample data.
- A skipped test is not a pass. Report it.
- Ticking the last task does not make the site ready for the public. The plan lists what else is needed, including a second admin sign-in step, backups and legal text.
