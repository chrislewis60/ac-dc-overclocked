# 0003: Hold tickets and take payment with Stripe Checkout

- **Status**: Accepted by Chris Lewis (product owner)
- **Date**: 2026-12-31

## Context

Tickets are limited, buyers may abandon payment, and payment confirmations can arrive late, twice or not at all. The owner chose Stripe in test mode. Stripe's payment pages cannot expire in under 30 minutes.

## Decision

1. In one transaction, check availability and create a `pending` order that holds the tickets.
2. Create a Stripe-hosted payment page that expires after about 31 minutes, using prices from the database.
3. Issue tickets through one function that is safe to repeat. The webhook, the returning buyer's page and a background check all call it. It always asks Stripe for the payment status.
4. Release a hold only when Stripe confirms the payment page has expired or been cancelled.
5. Refunds are made in Stripe. A full refund voids the order's tickets.

The app refuses to start with a live Stripe key until a later decision allows live payments.

## Consequences

- Card details never reach the site.
- Tickets are still issued if the buyer closes the browser or a webhook is missed.
- An abandoned checkout can keep tickets off sale for about half an hour. Cancelling releases them straight away.
- Refunds reach the site only through the webhook, so the Stripe command-line tool is needed to try them locally.
- If Stripe is unavailable, holds last longer rather than risking a double sale.

## Alternatives considered

- **Releasing holds after 10 minutes**: could sell a ticket that someone else is still able to pay for.
- **Our own card form**: more security responsibility for no clear gain.
- **An outside ticket seller**: less to build, but the band loses the customer relationship and the pre-sale and setlist features.
