# Overclocked band website

A website for the band Overclocked, where fans join the mailing list, buy tickets and chat with an AI, and the band runs it all.

## Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Documentation](#documentation)
- [Support and Ownership](#support-and-ownership)
- [Contributing](#contributing)

## Overview

Overclocked is a new band. The site introduces the band, builds a mailing list the band owns, sells tickets for shows and answers fan questions. Band members sign in to a private admin area to manage shows, ticket types, albums and band facts, see sales and subscribers, and admit ticket holders at the door.

The visual design is mock-up 9A, [Blackout](mockups/blackout.html). Payments run in Stripe test mode, so no money is taken. The AI chat answers from published band facts only and cannot see personal data or change anything.

**Status:** In development. The specification, plan, decision records and tasks are written; the application code is not yet in the repository.

## Key Features

- **Homepage**: next show, tour dates, band story and albums in the Blackout design.
- **Mailing list**: double opt-in sign-up, recorded consent and one-click unsubscribe.
- **Ticketing**: held tickets, Stripe Checkout payment, emailed tickets with QR codes and no overselling.
- **Admin area**: manage content, orders and subscribers, export or delete subscriber data, with an audit log.
- **Door check-in**: scan a ticket once; repeat, wrong-show and refunded tickets are refused with a reason.
- **AI chat**: an AI assistant answering questions about the band, with limits and an admin off switch.
- **Pre-sale codes**: early tickets for the mailing list.
- **City vote**: fans say where they want the band to play next.
- **Street team**: credit for fans who bring in new confirmed subscribers.
- **Setlist vote**: one song vote per ticket on the night.

## Architecture

One TypeScript project: a React single-page app served by an Express API, with SQLite storage. Stripe and Azure OpenAI sit behind small interfaces, each with a built-in fake, so the site runs on one machine without accounts or keys.

```mermaid
flowchart LR
  fan[Fan] --> web[React site]
  admin[Band admin] --> web
  web --> api[Express API]
  api --> db[(SQLite)]
  api --> stripe[Stripe, test mode]
  api --> ai[Azure OpenAI]
  api --> mail[Email queue]
```

| Component | Responsibility | Technology |
|---|---|---|
| `apps/web` | Public pages and admin area | React, Vite |
| `apps/api` | API, page details for search and link previews, background email and payment checks | Express, SQLite (`better-sqlite3`) |
| `packages/shared` | Validation rules and types used by both | TypeScript, Zod |

Detail: [implementation plan](specs/001-overclocked-website/plan.md), [data model](specs/001-overclocked-website/data-model.md) and the [decision records](docs/adr/).

## Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | 24 | `node --version` |
| Stripe account | — | Optional. Test mode only, for real test payments |
| Azure OpenAI resource | — | Optional. Needed only for the real AI chat; this uses paid services |

## Getting Started

The commands below are the planned set from the [quickstart](specs/001-overclocked-website/quickstart.md). They work once the implementation tasks have created them.

1. Install and prepare local settings:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

2. Create the database, sample data and an admin account:

   ```powershell
   npm run db:migrate
   npm run db:seed
   npm run admin:create -- --email you@example.com
   ```

3. Run:

   ```powershell
   npm run dev
   ```

   The site is available at `http://localhost:5173`. Emails are written as files in `.data/outbox`. Admins sign in at `/admin` with the email and password set in the previous step.

Seed data is synthetic. Stripe and Azure OpenAI keys are optional; never commit them.

## Configuration

| Setting | Purpose | Default |
|---|---|---|
| `PAYMENTS` | `fake` or `stripe` payment provider | `fake` |
| `CHAT` | `fake` or `azure` chat provider | `fake` |

Settings live in `.env`, copied from `.env.example`. Secrets (Stripe test key, signing secret, Azure OpenAI key) are not listed here. The app refuses to start with a live Stripe key. Setting names beyond these are defined during implementation.

## Testing

```powershell
npm run check
npm run test:e2e
npm test -- oversell
```

`check` runs type checking, linting, and unit and API tests. `test:e2e` runs Playwright journeys with accessibility checks. `oversell` proves 200 simultaneous attempts on 50 tickets sell exactly 50. Tests use fakes and synthetic data; no network or cloud services are needed. Manual and optional live-service scenarios are in the [quickstart](specs/001-overclocked-website/quickstart.md). Standards: [testing](.github/standards/testing.md).

## Deployment

The site runs on the owner's machine first. The hosting choice is not yet made; it needs a permanent disk and a single running server ([ADR 0002](docs/adr/0002-use-sqlite-for-storage-and-background-work.md)). Environments and pipeline: To be confirmed.

## Project Structure

| Path | Contains |
|---|---|
| `apps/web`, `apps/api`, `packages/shared` | Application code (planned, see the [plan](specs/001-overclocked-website/plan.md#source-code-repository-root)) |
| `specs/` | Feature specification, plan, contracts, tasks |
| `docs/adr/` | Architecture decision records |
| `mockups/` | Design mock-ups, including the chosen Blackout design |
| `assets/` | Source images |
| `.github/standards/` | Engineering standards |
| `.specify/` | Spec Kit constitution, templates and scripts |

## Documentation

| Topic | Where |
|---|---|
| Specification and acceptance scenarios | [specs/001-overclocked-website/spec.md](specs/001-overclocked-website/spec.md) |
| Plan, research and tasks | [plan.md](specs/001-overclocked-website/plan.md), [research.md](specs/001-overclocked-website/research.md), [tasks.md](specs/001-overclocked-website/tasks.md) |
| API, chat and page contracts | [contracts/](specs/001-overclocked-website/contracts/) |
| Decisions | [docs/adr/](docs/adr/) |
| Standards | [.github/standards/](.github/standards/) |
| Project constitution | [.specify/memory/constitution.md](.specify/memory/constitution.md) |
| Ideas not in this release | [promotion-ideas.md](specs/001-overclocked-website/promotion-ideas.md) |

## Support and Ownership

| Role | Contact |
|---|---|
| Product owner | Chris Lewis |
| Technical owner | To be confirmed |
| Support | To be confirmed |

Report security concerns privately to the product owner, not in public issues.

## Contributing

Work follows the Spec Kit flow (specify, plan, tasks, implement) and the [constitution](.specify/memory/constitution.md): tests first, security review and decision records for significant choices. Open a pull request against `main`.
