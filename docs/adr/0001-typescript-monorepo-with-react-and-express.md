# 0001: Build the site as one TypeScript project with React and Express

- **Status**: Accepted by Chris Lewis (product owner)
- **Date**: 2026-12-31

## Context

Overclocked needs a public website, private admin pages and a server for tickets, subscribers and an AI chat. The owner asked for React and Express. It will run on the owner's machine first, with hosting chosen later.

## Decision

Use one npm workspace:

- `apps/web`: React and Vite, built as a single-page app
- `apps/api`: Express, which also serves the built site and adds page details to the HTML for search engines and link previews
- `packages/shared`: validation rules and types used by both

External services (payments, AI, email and the clock) sit behind small interfaces, each with a fake for tests and offline use.

## Consequences

- One address serves everything, so there are no cross-origin rules to manage.
- One set of validation rules covers the browser and server.
- The whole site stops if the one server stops. That is acceptable at this scale.
- TypeScript stays at 6.0 until the linting tools support version 7.

## Alternatives considered

- **Next.js**: better built-in page rendering, but replaces Express, which was requested.
- **Separate frontend and backend hosting**: more to run and secure, with no benefit yet.
- **Plain JavaScript**: less setup, but loses checks across the browser and server.
