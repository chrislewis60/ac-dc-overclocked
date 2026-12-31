# Implementation Plan: Overclocked band website

**Branch**: `001-overclocked-website` | **Date**: 2026-12-31 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-overclocked-website/spec.md`

## Summary

Turn mock-up 9A (Blackout) into a working website for Overclocked. Fans can discover the band, join the mailing list, buy tickets and chat with an AI. The band can run everything from a private admin area. Pre-sale codes, a city vote, a street team and a setlist vote give fans reasons to join, share and come back.

It is one TypeScript project: a React site served by an Express API, with SQLite storage. Stripe (test mode) and Azure OpenAI sit behind interfaces with built-in fakes, so the whole site runs on one machine with no accounts or keys. Reasons and alternatives are in [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 6.0 on Node.js 24

**Primary Dependencies**: React 19, Vite 8, React Router 8, Express 5, Zod 4, `better-sqlite3` 13, `stripe` 23, `openai` 7, `@azure/identity` 4, Helmet 9, `express-rate-limit` 8, Pino 10, `qrcode` 1.5. `sharp` at build time only

**Storage**: SQLite file in `.data/`, excluded from Git

**Testing**: Vitest 5, Supertest 7, React Testing Library 16, Playwright 1.66 with axe

**Target Platform**: Current versions of Chrome, Edge, Firefox and Safari, on phones and desktops. The server runs locally on Windows first

**Project Type**: Web application (frontend and backend)

**Performance Goals**: Homepage main content within 2.5 seconds on a typical mobile connection *(proposed)*. 200 simultaneous attempts on 50 tickets sell exactly 50

**Constraints**: One running server. Works offline with fakes. Test payments only. WCAG 2.2 AA. No tracking cookies

**Scale/Scope**: 8 user stories, about 10 public pages and an admin area. Sized for club shows of a few hundred people *(assumption)*

There are no unresolved technical unknowns. Business questions Q-01 to Q-06 are in the [spec](spec.md#open-questions).

## Constitution Check

*GATE: checked before research and again after design.*

The constitution is titled for a different project, GGB AI Factory. Its principles are applied here in full. The .NET details in the Copilot instructions do not apply.

| Principle | Before research | After design | How it is met |
|---|---|---|---|
| I. Test-first development | Pass | Pass | Each phase starts with a test list for the owner to approve, then failing tests, then code. **No test list has been approved yet.** |
| II. Security by default | Pass | Pass | See [Security design](#security-design). To be checked again before merging. |
| III. Decision records | Pass | Pass | Six [decision records](../../docs/adr/), all accepted by the owner on 2026-12-31. |
| IV. Observability and testability | Pass | Pass | Structured logs with request IDs, a health check, and fakes for every outside service and the clock. |

One exception to a standard is recorded under [Complexity Tracking](#complexity-tracking).

## Project Structure

### Documentation (this feature)

```text
specs/001-overclocked-website/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── promotion-ideas.md
├── checklists/requirements.md
└── contracts/
    ├── openapi.yaml
    ├── chat.md
    └── pages.md
docs/adr/0001 to 0006
```

`tasks.md` is created later by `/speckit-tasks`.

### Source Code (repository root)

```text
apps/
├── web/
│   ├── src/
│   │   ├── pages/          # one per address in contracts/pages.md
│   │   ├── components/
│   │   ├── admin/          # loaded only when needed
│   │   ├── api/            # typed calls to the API
│   │   └── styles/         # carried over from mock-up 9A
│   └── tests/
└── api/
    ├── src/
    │   ├── content/        # shows, albums, songs, facts
    │   ├── subscribers/
    │   ├── tickets/        # holds, payment, issuing, check-in
    │   ├── promotion/      # pre-sale, city vote, street team, setlist
    │   ├── chat/           # instructions, reply checks, limits
    │   ├── admin/          # sessions, audit, dashboard
    │   ├── email/          # queue and templates
    │   ├── services/       # Stripe, Azure OpenAI, email, clock and their fakes
    │   ├── db/migrations/
    │   └── http/           # app set-up, errors, limits, page details
    ├── tests/
    └── evaluations/chat/
packages/shared/            # validation rules and types
tests/e2e/                  # Playwright journeys
scripts/                    # images, seed data, create admin
mockups/                    # kept for reference
```

**Structure Decision**: Two apps and one shared package. Each API folder owns its rules and its SQL, and routes stay thin. See [ADR 0001](../../docs/adr/0001-typescript-monorepo-with-react-and-express.md).

## How the main parts work

### Buying a ticket

```mermaid
sequenceDiagram
    actor Fan
    participant Site as Website and API
    participant DB as SQLite
    participant Stripe
    Fan->>Site: Choose tickets
    Site->>DB: Check stock and hold tickets (one transaction)
    Site->>Stripe: Create payment page, about 31 minutes
    Site-->>Fan: Go to payment page
    Fan->>Stripe: Pay
    par Any of these, in any order
        Stripe->>Site: Webhook
    and
        Fan->>Site: Return to order page
    and
        Site->>Site: Background check
    end
    Site->>Stripe: Confirm payment status
    Site->>DB: Issue tickets once and queue email (one transaction)
    Site-->>Fan: Tickets on screen and by email
```

### Answering a chat message

The server checks limits, combines the published band information with the conversation, asks Azure OpenAI for a short structured reply, checks it, then shows it. The AI never receives personal data and has no ability to act. Full rules are in [contracts/chat.md](contracts/chat.md).

## Security design

| Risk | Protection |
|---|---|
| Someone changes a price or quantity in the browser | Prices, limits and stock come only from the database |
| Fake payment confirmations | Stripe signature check, then asking Stripe for the real status |
| Forged or guessed tickets | Signed tokens, each limited to one purpose |
| Tickets or links leaking through logs | Tokens stay after `#` or in a header, and logs leave out headers, bodies and email addresses |
| Admin account attacks | Slow password hashing, attempt limits, short sessions, same-site cookies, origin checks and an audit log |
| Script injection from fan or admin text | React's escaping, no raw HTML, and a strict Content Security Policy |
| Chat manipulation | Nothing private to reveal, nothing it can change, checked replies and limits |
| Chat running up a bill | Visitor and daily limits, an off switch and an Azure spending alert |
| Fake sign-ups and votes | Email confirmation, rate limits and admin review of rewards |
| Finding out who is subscribed | The same reply for every address |
| Harmful spreadsheet content in exports | Formula characters are escaped |
| Secrets in Git | Only `.env.example` is committed. Start-up checks reject missing or live keys |

**Before public launch**, not covered by this plan: a second sign-in step for admins, backups, a retention policy, privacy and terms text, a security review of the hosted site, and advice on Q-01 and Q-03.

## Delivery order

Each phase leaves something usable. Each begins with the owner approving its test list.

| Phase | Delivers | Stories | Main proof |
|---|---|---|---|
| 0. Foundations | Project set-up, database, logging, error handling, fakes, images, and a new build check | None | A test page and health check pass in the new build check |
| 1. Launchable site | Blackout homepage, mailing list, confirmation emails, seed content | 1 | Quickstart scenario 1 |
| 2. Run the site | Admin sign-in, content editing, subscriber export and deletion, audit | 3, part | Create a show and see it on the homepage |
| 3. Tickets | Holds, Stripe test payment, tickets, email, door check-in | 2 and the rest of 3 | Scenarios 2, 3, 4 and 7 |
| 4. AI chat | The Roadie, limits, off switch, evaluation set | 4 | Scenario 8 |
| 5. Early tickets and city vote | Pre-sale codes, city voting | 5, 6 | Scenario 5 |
| 6. Fan extras | Street team, setlist vote | 7, 8 | Scenarios 5 and 6 |

Phases 4 and 5 can swap if you want pre-sale codes for an early show. Phase 5 needs phase 3. Phase 4 needs only phases 1 and 2, though its ticket buttons are more useful after phase 3.

**First things to prove in phase 0**: `better-sqlite3` installs on this machine, and the existing `ggb-ai-factory-ci.yml` build check is replaced. That file builds a .NET solution which is not in this repository, so it would fail on every pull request.

## Main risks

| Risk | Response |
|---|---|
| The scope is large for a new band's site | Phase 1 is worth launching alone. Later phases can stop or change after each one. |
| The chat says something wrong or embarrassing | Clear label, published facts only, evaluation, off switch. Some risk remains and is accepted in ADR 0004. |
| SQLite limits hosting choices | Choose a host with a permanent disk, or plan the move described in ADR 0002. |
| Street team rewards break email marketing rules | No messages sent for fans, public sharing only, and a check before launch (Q-03). |
| Placeholder band story, facts and dates reach the public | Seed data is marked as sample, and replacing it is a launch requirement. |

## Complexity Tracking

| Exception | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| AI replies reach fans without recorded human review, against AIE-08 | The owner chose natural, immediate answers without approval | AI choosing from approved answers meets the rule, but the owner preferred natural replies. Controls are in [ADR 0004](../../docs/adr/0004-ai-chat-without-human-approval.md). |

## Before coding starts

1. ~~Accept the decision records.~~ Done on 2026-12-31: 0001 to 0006 are accepted.
2. Agree the *proposed* targets (Q-06).
3. Run `/speckit-tasks`, then approve the first phase's test list.
