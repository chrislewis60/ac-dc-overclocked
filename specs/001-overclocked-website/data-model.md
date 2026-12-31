# Data model: Overclocked band website

Storage is SQLite ([ADR 0002](../../docs/adr/0002-use-sqlite-for-storage-and-background-work.md)).

**Conventions**

- IDs are random UUIDs, stored as text.
- Moments in time are UTC ISO 8601 text. Show times are local time plus an IANA time zone, such as `Europe/London`.
- Money is a whole number of minor units (pence or cents) plus a currency code.
- `email_key` is the address trimmed and lower-cased, and is used for uniqueness. Provider-specific tricks, such as removing dots, are not applied.
- Tables marked **personal** hold personal data. Retention periods are undecided (Q-02).

## Content

### shows

| Field | Rules |
|---|---|
| id, slug | slug unique, lower case letters, digits and hyphens |
| city, country, venue | required, up to 100 characters; country is a two-letter code |
| starts_at_local, doors_at_local, time_zone | doors not after start |
| currency | `GBP` or `EUR`; fixed once an order exists |
| status | see below |
| general_sale_at | required before going on sale |
| presale_at | optional; before general_sale_at |
| setlist_vote | `closed`, `open` or `finished` |

```text
draft -> published -> cancelled
```

Whether a published show is "coming soon", "pre-sale", "on sale", "sold out" or "past" is worked out from its dates and availability. It is not stored.

### ticket_types

| Field | Rules |
|---|---|
| id, show_id, name, description | name unique within a show |
| price_minor | 100 or more |
| capacity | 1 or more; cannot go below sold plus held |
| max_per_order | 1 to 10, default 6 |

**Available** = capacity − quantity in `pending` orders − tickets that are `valid` or `admitted`.

### albums, songs, band_facts

| Table | Fields |
|---|---|
| albums | id, slug, title, released_on, story, cover_image, listen_url (https, optional), sort_order, published |
| songs | id, title, album_id (optional) |
| band_facts | id, topic, text (up to 1,000 characters), published, updated_at |

Only published facts, albums and shows are ever sent to the AI.

## Ticketing

### orders (**personal**)

| Field | Rules |
|---|---|
| id, show_id | |
| buyer_name, buyer_email | 1 to 100 characters; valid email |
| status | see below |
| currency, total_minor | calculated by the server |
| stripe_session_id | unique when present |
| hold_expires_at | about 31 minutes after creation |
| presale_code_id | optional |
| attention_reason | set when an admin needs to act |
| terms_version | the refund terms shown to the buyer |
| created_at, paid_at | |

```text
pending -> paid -> refunded
pending -> expired
```

- `pending -> expired` happens only when Stripe confirms the session has expired or been cancelled, or when no session was ever created.
- `pending -> paid` creates the tickets and queues the email in the same transaction. Repeating it does nothing.
- A payment reported for an `expired` order is recorded in `attention_reason`, never ignored.

### order_items

order_id, ticket_type_id, quantity (1 to max_per_order), unit_price_minor (copied at purchase). One row per ticket type in an order.

### tickets

| Field | Rules |
|---|---|
| id, order_id, ticket_type_id | |
| status | `valid`, `admitted` or `void` |
| admitted_at, admitted_by | set together, once |

The code shown to a fan is a signed token made from the ticket id. It is not stored.

### stripe_events

event_id (primary key), type, received_at. Stops the same event being handled twice. The event body is not stored.

## Audience

### subscribers (**personal**)

| Field | Rules |
|---|---|
| id, email, email_key | email_key unique |
| status | `pending`, `active` or `unsubscribed` |
| consent_version, consented_at, confirmed_at, unsubscribed_at | |
| source | optional campaign label, up to 50 characters |
| referral_code | unique, random |
| referred_by | optional subscriber id; never themselves; set only on first sign-up |

```text
pending -> active -> unsubscribed -> pending (only if they sign up again)
```

Rejoining never earns street team credit a second time. A deletion request removes the row but keeps a keyed hash of the address in `suppressed_emails`, so the person is not contacted again by accident. That table holds email_hash (primary key) and created_at. Signing up and confirming again removes the entry.

### presale_codes

id, show_id, subscriber_id, code (unique, 10 characters, no easily confused letters), order_id (optional). One per subscriber per show. A code is in use while its order is `pending` or `paid`, and free again if that order expires.

### cities and city_votes (**personal**)

| Table | Fields |
|---|---|
| cities | id, name, country, status (`open`, `booked` or `hidden`), show_id (when booked) |
| city_votes | id, email, email_key, city_id, status (`pending` or `confirmed`), created_at, confirmed_at |

Each `email_key` has at most one confirmed vote. Confirming a new vote replaces the old one in one transaction.

### reward_levels and rewards

| Table | Fields |
|---|---|
| reward_levels | id, name, description, joins_required (1 or more), active |
| rewards | id, subscriber_id, reward_level_id, status (`earned`, `approved`, `given` or `declined`), decided_by, decided_at |

One reward per subscriber per level.

### setlist_options and setlist_votes

| Table | Fields |
|---|---|
| setlist_options | show_id, song_id. Set by an admin as part of the show. |
| setlist_votes | ticket_id (primary key), song_id, updated_at |

A vote is accepted only if the ticket is not void, voting is open for its show and the song is an option there.

## Operations

| Table | Fields | Notes |
|---|---|---|
| admins | id, email_key, password_hash, disabled_at | Created from the command line. No public sign-up. |
| admin_sessions | token_hash, admin_id, created_at, last_seen_at, expires_at | Ends after 30 minutes idle or 12 hours *(proposed)* |
| audit_log | id, admin_id, action, entity_type, entity_id, at | Append-only. Holds identifiers, not personal data. |
| email_queue | id, template, entity_id, recipient, status, attempts, next_attempt_at, last_error | **Personal**. Content is created when sending, so tokens are not stored. |
| chat_usage | id, at, model, prompt_version, input_tokens, output_tokens, duration_ms, outcome | Never holds message text or visitor identity. |
| settings | key, value | Includes `chat_enabled`. |

## Rules that must hold

1. For every ticket type, sold plus held never exceeds capacity.
2. A `paid` order has exactly as many tickets as its items add up to.
3. A marketing email is queued only for an `active` subscriber, and status is checked again just before sending.
4. A pre-sale code belongs to at most one `pending` or `paid` order.
