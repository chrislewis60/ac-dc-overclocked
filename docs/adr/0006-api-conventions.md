# 0006: API conventions

- **Status**: Accepted by Chris Lewis (product owner)
- **Date**: 2026-12-31

## Context

The website is the only planned user of the API. Payment events from Stripe are the only calls from outside.

## Decision

- JSON over HTTP under `/api`, described in the [OpenAPI contract](../../specs/001-overclocked-website/contracts/openapi.yaml). Tests check responses against it.
- No version number in addresses, because the site and API are released together. If anyone else starts using the API, add `/api/v1` first.
- Errors use the standard "problem details" format with a stable `code`, a plain message and a request ID. Internal details are logged, never returned.
- Unknown fields are rejected in requests.
- Requests that could be repeated by accident are safe to repeat: confirming, unsubscribing, cancelling, issuing tickets and sending pre-sale codes.
- Money is sent as whole minor units with a currency. Show times are local with a time zone.
- Rate limits apply to sign-in, email forms, orders and chat.

## Consequences

- The site and API must be released together.
- Fans get consistent messages, and problems can be traced by request ID.

## Alternatives considered

- **GraphQL**: flexible, but unnecessary for a handful of known pages.
- **Versioned addresses now**: extra work with no outside users.
