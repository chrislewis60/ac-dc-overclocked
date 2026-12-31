# Research: Overclocked band website

Checked on 2026-12-31. Package versions are the latest published on npm that day unless noted. No package has been installed or tried in this project yet.

## R-01 Language and layout

- **Decision**: TypeScript 6.0 everywhere, in one npm workspace with `apps/web`, `apps/api` and `packages/shared`. Node.js 24, which is already installed (24.10.0).
- **Rationale**: The browser and server share one set of validation rules, so they cannot drift apart. TypeScript 7.1.2 is the latest, but `typescript-eslint` 8.79.0 supports only versions below 6.1.
- **Alternatives considered**: Plain JavaScript (loses the type checks the coding standard asks for). TypeScript 7 (no supported linting yet). Separate repositories (more work for no benefit at this size).

## R-02 Frontend

- **Decision**: React 19 with Vite 8 and React Router 8, as a single-page app. Express serves the built files and inserts each page's title, description, share image and event data into the HTML. Plain CSS, carrying over the Blackout mock-up's variables and the self-hosted Archivo font.
- **Rationale**: Link previews and search engines need page details in the HTML, but full server rendering is not needed for that. The mock-up's CSS already works at phone and desktop sizes.
- **Alternatives considered**: Next.js (the owner asked for Express, and this would add a second server). A component library or Tailwind (would mean rebuilding a finished design). The GGB UK shared component library (built for another organisation's applications and brand).

## R-03 Backend

- **Decision**: Express 5 with Zod 4 for validation, Helmet for security headers, `express-rate-limit` and Pino for structured logs.
- **Rationale**: Express was requested. Version 5 passes errors from asynchronous handlers to the error handler without extra code. The others are small and well established.
- **Alternatives considered**: NestJS (more structure than one small service needs).

## R-04 Storage

- **Decision**: SQLite through `better-sqlite3` 13, with parameterised SQL in one module per area and numbered `.sql` migration files.
- **Rationale**: The site runs on one machine, and Docker and PostgreSQL are not installed. SQLite allows one writer at a time, which makes "check availability, then hold" safe inside one transaction.
- **Alternatives considered**:
  - PostgreSQL: the better choice with several servers, but it adds setup now. See ADR 0002 for when to move.
  - Node's built-in `node:sqlite`: became a release candidate in Node 24.15, and is still marked experimental in the installed 24.10.
  - Drizzle ORM: useful, but another layer and tool to learn, and its SQLite table definitions would still need rewriting for PostgreSQL.
- **To verify first**: that `better-sqlite3` installs on this Windows machine without build tools. If it does not, upgrade Node to 24.15 or later and use `node:sqlite` behind the same modules.

## R-05 Payments

- **Decision**: Stripe-hosted Checkout in test mode. One "fulfil order" function is called from three places: the Stripe webhook, the order page when the buyer returns, and a regular background check.
- **Rationale**:
  - Stripe says webhooks are required, because buyers may never return to the site. It also recommends triggering fulfilment from the return page, and warns that the function may run several times at once ([guide](https://docs.stripe.com/checkout/fulfillment)).
  - Checkout sessions must last between 30 minutes and 24 hours ([guide](https://docs.stripe.com/payments/checkout/managing-limited-inventory)). Holds therefore last about 31 minutes, or less if the buyer cancels.
  - The return page and background check let everything work locally without the Stripe command-line tool, which is not installed.
- **Alternatives considered**: Building our own card form (more security responsibility). Releasing holds sooner than Stripe expires (risks selling a ticket twice). Expiring sessions early with Stripe's expire call is possible, and is used when a buyer cancels.

## R-06 AI chat

- **Decision**: Azure OpenAI through the `openai` package's Responses API at the `/openai/v1/` address. The server sends the published band facts, albums and shows with each question. Replies use a fixed JSON shape and are checked before being shown. A built-in fake is the default locally and in tests.
- **Rationale**:
  - Microsoft recommends the Responses API for Azure OpenAI models, and the v1 address needs no dated API version ([docs](https://learn.microsoft.com/en-us/azure/foundry/openai/api-version-lifecycle)).
  - The band's facts are small enough to send whole, so a search index would add cost and failure points for nothing.
  - Waiting for the complete reply lets the server check it before anyone sees it. Replies are kept short so the wait stays reasonable.
- **Privacy**:
  - The Responses API can store conversation history in the Azure resource. Requests will set `store: false`.
  - Azure states that prompts are not used to train models without permission. Its separate abuse monitoring still applies ([docs](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/openai/data-privacy)).
  - "Global" deployments may process data in any region. Prefer a regional UK or EU deployment. UK South supports the Responses API, but availability of the chosen model there must be confirmed.
- **Alternatives considered**: Streaming replies word by word (unchecked text would reach fans). A vector database (not needed at this size). Letting the AI look up orders (would expose personal data).
- **Not chosen yet**: the model. Run the evaluation set on a small, cheap model first and move up only if it misses the target (Q-04).

## R-07 Sign-in and private links

- **Decision**: Admins sign in with an email and password, hashed with Node's built-in `scrypt`, and get a server-side session in a secure cookie. Fans have no accounts. Their emailed links carry a signed token after the `#` in the address.
- **Rationale**: Browsers do not send anything after `#` to servers, so tokens stay out of server logs and referrer headers. Signed tokens mean the database does not hold codes that would let a thief forge tickets.
- **Alternatives considered**: Fan accounts (extra effort for fans, more personal data to protect). A hosted sign-in service (worth revisiting with public hosting).

## R-08 Email

- **Decision**: Emails are queued in the database in the same transaction as the change that caused them, then sent in the background with retries. Locally, they are written to files.
- **Rationale**: A ticket email cannot be lost if the app stops just after payment. No email provider has been chosen yet, so only the file version is built now.
- **Alternatives considered**: Sending during the request (slow, and lost on failure). A separate queue service (unnecessary for one machine).

## R-09 Email marketing and ticket rules

- **Decision**: Separate, unticked marketing consent with email confirmation; suppression after unsubscribing; no "email a friend" feature.
- **Rationale**: The ICO says marketing emails to individuals need specific consent, with a limited exception for existing customers, and that encouraging others to forward marketing can count as sending it ([guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/electronic-and-telephone-marketing/electronic-mail-marketing/), marked as under review). Consent plus confirmation is stricter than the minimum, and gives better evidence.
- **Selling online**: GOV.UK lists information that must be given before an order, including seller details, full price and cancellation rights ([guidance](https://www.gov.uk/online-and-distance-selling-for-businesses)).
- **Not verified**: how cancellation rights apply to tickets for a dated event, and what applies to buyers in the EU. The legislation site was unavailable. This needs proper advice before live sales (Q-01).

## R-10 Testing

- **Decision**: Vitest 5 for unit and API tests, with Supertest for real HTTP requests against a temporary SQLite file. React Testing Library for components. Playwright with axe for browser journeys and accessibility. Fakes for Stripe, AI, email and the clock.
- **Rationale**: Covers each level in the testing standard, with no network access needed.
- **Limits**: Fakes do not prove that Stripe or Azure OpenAI work. The quickstart has separate manual checks for each.

## R-11 Images

- **Decision**: A build script uses `sharp` to make several AVIF and WebP sizes. Originals stay in `assets/images`.
- **Rationale**: Originals are about 1.5 MB each, which would miss the proposed loading target on mobile.
