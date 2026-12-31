# 0002: Use SQLite for storage and background work

- **Status**: Accepted by Chris Lewis (product owner)
- **Date**: 2026-12-31

## Context

The site stores orders, tickets, subscribers and votes. It must never oversell, and must not lose a ticket email if it stops just after a payment. It runs on one machine without Docker or PostgreSQL installed.

## Decision

Store everything in one SQLite file through `better-sqlite3`, using parameterised SQL and numbered migration files. Holds and purchases run in write transactions. Emails are queued in the same transaction as the change that caused them. A background loop in the server sends emails and checks unfinished payments.

## Consequences

- No database server to install, and tests can use a temporary file.
- SQLite's single writer makes stock checks simple and safe.
- Only one copy of the server can run at a time, on hosting with a permanent disk.
- The database file holds personal data. It must be excluded from Git, protected and backed up before public launch.
- **Move to PostgreSQL** if the chosen host has no permanent disk, more than one server is needed, or a busy on-sale test shows writes queuing. SQL is kept in one place per area to make that manageable, but it would still be real work.

## Alternatives considered

- **PostgreSQL now**: more capable, but more setup before anything can be tried.
- **Node's built-in SQLite**: still experimental in the installed Node version. This is the fallback if `better-sqlite3` will not install.
- **A separate job queue**: unnecessary for one server.
