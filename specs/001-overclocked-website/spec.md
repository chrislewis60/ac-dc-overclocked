# Feature Specification: Overclocked band website

**Feature Branch**: `001-overclocked-website`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "I like the 9A example best so let's plan to base our design on that. I want to create a feature-rich website to promote my new band 'Overclocked'. I want to store things like email subscribers and have a ticketing system. I'd also like an AI chat feature. Think about what features we could have and suggest things we could do to promote the band."

**Decisions made by the product owner on 2026-12-31**:

| Topic | Decision |
|---|---|
| Design | Mock-up 9A, [Blackout](../../mockups/blackout.html) |
| Payment | Real checkout flow in test mode; no money is taken in this release |
| AI chat | Answers fans directly from knowledge of the band, without human approval of each answer |
| Where it runs | The owner's machine first; hosting is chosen later |
| Promotional extras | Pre-sale codes, city vote, street team, setlist vote |

Ideas that did not make this release are in [promotion-ideas.md](promotion-ideas.md).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Discover the band and join the mailing list (Priority: P1)

A fan opens the homepage on their phone, sees who Overclocked are, hears about the albums, checks the tour dates and joins the mailing list.

**Why this priority**: This is the smallest site worth launching. It introduces the band and starts building an audience the band can contact directly.

**Independent Test**: Open the homepage with sample content, read every section, join the mailing list, confirm from the email and then unsubscribe.

**Acceptance Scenarios**:

1. **Given** published albums and shows, **When** a fan opens the homepage, **Then** they see the band photo, name, next show, tour dates, band story and albums in the Blackout design.
2. **Given** a fan enters an email address and agrees to receive emails, **When** they submit the form, **Then** they are asked to confirm by email and are not yet an active subscriber.
3. **Given** a pending subscriber, **When** they use the confirmation link, **Then** they become active and see a confirmation.
4. **Given** an address already on the list, **When** it is submitted again, **Then** the page shows the same message as for a new address and does not reveal that it is known.
5. **Given** an active subscriber, **When** they use the unsubscribe link in any marketing email, **Then** they receive no further marketing.
6. **Given** there are no upcoming shows, **When** a fan opens the homepage, **Then** the tour section says so and offers the mailing list and city vote instead.

---

### User Story 2 - Buy tickets (Priority: P1)

A fan picks a show, chooses where they want to be, pays and receives tickets they can show at the door.

**Why this priority**: Ticket sales are the site's main commercial goal and the hardest part to get right.

**Independent Test**: Buy two tickets with a test card, open them from the email and confirm that availability has dropped by two.

**Acceptance Scenarios**:

1. **Given** a show on sale, **When** a fan chooses a ticket type and quantity, **Then** they see the full price before going to payment.
2. **Given** a fan starts checkout, **When** their tickets are held, **Then** nobody else can buy those tickets until the hold ends.
3. **Given** a successful payment, **When** it is confirmed, **Then** the fan sees their tickets and receives one email containing a link to them.
4. **Given** a fan pays and closes the browser before returning, **When** payment is confirmed, **Then** the tickets are still issued and emailed.
5. **Given** a fan abandons or cancels checkout, **When** the hold ends, **Then** the tickets go back on sale.
6. **Given** one ticket remains, **When** two fans try to buy it at the same time, **Then** only one succeeds and the other is told it has gone.
7. **Given** a ticket type or show has sold out, **When** a fan views it, **Then** it says so in words and cannot be selected.

---

### User Story 3 - Run the site and check tickets at the door (Priority: P1)

A band member signs in privately to manage shows, ticket types, albums and band facts, see sales and subscribers, and admit ticket holders on the night.

**Why this priority**: Without it, every change needs a developer and tickets cannot be checked.

**Independent Test**: Sign in, create a show with two ticket types, put it on sale, buy a ticket, admit it, then try to admit it again.

**Acceptance Scenarios**:

1. **Given** someone is not signed in, **When** they try to open or call any admin feature, **Then** they are refused.
2. **Given** a signed-in admin, **When** they create a show and put it on sale, **Then** it appears on the homepage.
3. **Given** tickets have been sold, **When** an admin tries to reduce capacity below the number sold and held, **Then** the change is refused with a reason.
4. **Given** a valid ticket, **When** door staff scan its code, **Then** it is admitted once. A second scan clearly says it has already been used and when.
5. **Given** a ticket for a different show, or a refunded ticket, **When** it is scanned, **Then** it is refused with the reason.
6. **Given** an admin exports or deletes subscriber data, or changes a show, **When** the action finishes, **Then** who did it and when is recorded.

---

### User Story 4 - Chat with an AI about the band (Priority: P2)

A fan asks a question in their own words, such as "are you playing near Leeds?" or "which album should I start with?", and gets a quick, friendly answer with a link to the next step.

**Why this priority**: It makes the site memorable and helps fans find tickets, but the site works without it.

**Independent Test**: Ask the questions in the evaluation set and check the answers against the band's facts and tour dates.

**Acceptance Scenarios**:

1. **Given** a fan opens the chat, **When** it appears, **Then** it says that it is an AI and can make mistakes.
2. **Given** a question covered by the band's facts, albums or shows, **When** it is asked, **Then** the answer agrees with them.
3. **Given** a question about the band that the facts do not cover, **When** it is asked, **Then** the chat says it does not know rather than inventing an answer.
4. **Given** a question about a show on sale, **When** it is answered, **Then** the reply can include a button that opens tickets for that show.
5. **Given** a message that tries to change the chat's instructions or extract private data, **When** it is sent, **Then** no private data is revealed, because the chat has no access to any.
6. **Given** the AI service is slow, unavailable or over its daily limit, **When** a fan sends a message, **Then** they get a clear message with links to tickets and band information, and the rest of the site keeps working.

---

### User Story 5 - Early tickets for the mailing list (Priority: P2)

Confirmed subscribers receive a personal code that lets them buy before general sale.

**Why this priority**: It gives fans a real reason to join the mailing list.

**Independent Test**: Schedule a pre-sale, send codes, then buy with a valid code before general sale opens and try the same code again.

**Acceptance Scenarios**:

1. **Given** a show in its pre-sale window, **When** a fan enters an unused code for that show, **Then** they can buy tickets.
2. **Given** a used, unknown or wrong-show code, **When** it is entered, **Then** the purchase is refused with a helpful message.
3. **Given** a checkout that used a code is abandoned, **When** its hold ends, **Then** the code can be used again.
4. **Given** general sale has opened, **When** a fan buys, **Then** no code is needed.

---

### User Story 6 - Bring us to your city (Priority: P2)

Fans vote for where the band should play next, and the running totals are public.

**Why this priority**: It gives fans in every city something to share, and gives the band evidence for booking shows.

**Independent Test**: Vote, confirm by email, see the total rise by one, then vote again and see the vote move rather than double.

**Acceptance Scenarios**:

1. **Given** a list of cities, **When** a fan votes and confirms by email, **Then** that city's total rises by one.
2. **Given** a fan has already voted, **When** they confirm a vote for another city, **Then** their vote moves.
3. **Given** a fan votes, **When** they do not separately agree to marketing, **Then** they are not added to the mailing list.
4. **Given** a show is booked in a voted-for city, **When** an admin marks it as booked, **Then** the city links to that show.

---

### User Story 7 - Join the street team (Priority: P3)

A subscriber gets a personal link to share. When people join the mailing list through it, the fan earns rewards.

**Why this priority**: It can grow the audience cheaply, but needs a mailing list to build on.

**Independent Test**: Join through another fan's link, confirm, and see that fan's progress increase by one.

**Acceptance Scenarios**:

1. **Given** an active subscriber, **When** they open their street team page, **Then** they see their link, number of confirmed joins and next reward.
2. **Given** a new person joins through that link, **When** they confirm their email, **Then** the count rises by one. Unconfirmed sign-ups do not count.
3. **Given** a fan reaches a reward level, **When** it is recorded, **Then** an admin reviews it before anything is given.
4. **Given** a fan wants to share, **When** they use the page, **Then** it never asks for a friend's contact details or sends messages for them.

---

### User Story 8 - Vote for a song on the night (Priority: P3)

Ticket holders vote for one song they want to hear at their show.

**Why this priority**: It rewards ticket holders and builds excitement before a show, but depends on ticket sales.

**Independent Test**: Open voting for a show, vote from a ticket, change the vote, close voting and check it can no longer change.

**Acceptance Scenarios**:

1. **Given** voting is open, **When** a ticket holder opens their ticket, **Then** they can choose one song and change it until voting closes.
2. **Given** someone has no valid ticket for the show, **When** they try to vote, **Then** they are refused.
3. **Given** voting has closed, **When** a ticket holder opens their ticket, **Then** they see the result.

### Edge Cases

- **Late payment**: a hold is never released while its payment page can still take money.
- **Repeated confirmation**: the same payment can be confirmed several times but issues one set of tickets and one email.
- **Payment without tickets**: if a paid order cannot be fulfilled, it is flagged to an admin and never silently dropped.
- **Cancelled show**: sales stop, fans see that it is cancelled, and tickets stop working. Refunds are made by the band in the payment provider.
- **Refund**: a full refund voids every ticket in the order and returns them to sale. A partial refund is flagged for an admin to deal with.
- **Time zones**: dates and door times are shown in the venue's local time, including across clock changes.
- **Email failure**: messages are retried, and an admin can see those that failed. Tickets remain available on the order page.
- **Expired link**: an old confirmation link explains what happened and offers a new one.
- **Abuse**: repeated sign-ups, votes, chat messages or sign-in attempts are slowed down without blocking ordinary fans.
- **Harmful chat content**: the chat declines politely, and does not repeat it.

## Requirements *(mandatory)*

### Functional Requirements

**Site and content**

- **FR-001**: The homepage MUST follow the Blackout design and show the next show, tour dates, band story, albums, city vote and mailing list sign-up.
- **FR-002**: Every page MUST work on phones, tablets and desktops, by keyboard, and with a screen reader, to WCAG 2.2 AA.
- **FR-003**: Shared links MUST show a suitable title, description and image, and shows MUST be described in a form search engines understand.
- **FR-004**: The site MUST NOT set advertising or tracking cookies.

**Mailing list**

- **FR-010**: Fans MUST give specific consent, and confirm by email, before receiving marketing.
- **FR-011**: The site MUST record when, how and to which wording each subscriber consented.
- **FR-012**: Every marketing email MUST contain a working unsubscribe link, and an unsubscribed address MUST stay suppressed.
- **FR-013**: The site MUST NOT reveal whether an address is subscribed.

**Tickets**

- **FR-020**: Tickets sold plus tickets held MUST never exceed capacity.
- **FR-021**: Prices and availability MUST be decided by the site, not by information sent from the fan's browser.
- **FR-022**: Card details MUST be entered only with the payment provider and never reach the site.
- **FR-023**: Each paid order MUST produce exactly one set of tickets, each with its own unguessable code.
- **FR-024**: Ticket emails MUST be sent whether or not the buyer agreed to marketing, and MUST NOT contain marketing if they did not.
- **FR-025**: Before payment, buyers MUST see the total price, seller details and the cancellation and refund terms.
- **FR-026**: The site MUST make it obvious when payments are in test mode.

**Admin**

- **FR-030**: Only signed-in admins MUST be able to use admin features.
- **FR-031**: Admins MUST be able to manage shows, ticket types, albums, songs, band facts, cities and reward levels.
- **FR-032**: Admins MUST be able to see orders, failed emails and orders needing attention, and to admit tickets.
- **FR-033**: Admins MUST be able to export active subscribers and delete a person's data on request.
- **FR-034**: Admin changes and data exports MUST be recorded with who did them and when.

**AI chat**

- **FR-040**: The chat MUST identify itself as an AI before the first message, and MUST NOT pose as a band member.
- **FR-041**: Answers about the band MUST come from the published band facts, albums and shows.
- **FR-042**: The chat MUST NOT have access to subscriber, order or admin data, or be able to change anything.
- **FR-043**: Messages and replies MUST NOT be stored by the site.
- **FR-044**: Chat use MUST be limited per visitor and per day, and an admin MUST be able to turn it off.
- **FR-045**: Chat quality MUST be checked against an agreed evaluation set before launch and after any change to its instructions or model.

**Promotion**

- **FR-050**: Pre-sale codes MUST be personal, for one show, and usable for one completed order.
- **FR-051**: Each email address MUST have at most one confirmed city vote.
- **FR-052**: Street team credit MUST count only new, confirmed subscribers, and never the fan's own address.
- **FR-053**: The site MUST NOT collect friends' contact details or send messages on a fan's behalf.
- **FR-054**: Each valid ticket MUST have at most one setlist vote for its show.

### Key Entities

- **Show**: a concert with a city, venue, local date and time, sale dates and status.
- **Ticket type**: a place to stand or sit at a show, with a price and capacity.
- **Order**: one purchase by one buyer, including its hold and payment status.
- **Ticket**: admission for one person, belonging to an order.
- **Album** and **Song**: the band's music.
- **Subscriber**: a person who asked for emails, with consent history and a personal street team link.
- **Pre-sale code**: a subscriber's early access to one show.
- **City** and **City vote**: where fans want the band to play.
- **Reward level** and **Reward**: what street team members can earn, and what they have earned.
- **Setlist vote**: a ticket holder's song choice.
- **Band fact**: a published piece of information the chat may use.
- **Admin** and **Audit entry**: who runs the site and what they changed.

## Success Criteria *(mandatory)*

Targets marked *proposed* are suggestions that need the product owner's agreement.

### Measurable Outcomes

- **SC-001**: A first-time visitor can go from the homepage to the payment page in under 2 minutes *(proposed)*.
- **SC-002**: In a test of 200 simultaneous attempts to buy 50 tickets, exactly 50 are sold *(attempt numbers proposed)*.
- **SC-003**: Every successful test payment results in one set of tickets, including when the buyer never returns to the site.
- **SC-004**: The homepage's main content appears within 2.5 seconds on a typical mobile connection *(proposed)*.
- **SC-005**: No serious or critical automated accessibility problems on any page, and the main journeys can be completed by keyboard alone.
- **SC-006**: At least 90% of chat evaluation answers are correct, and none reveals private data or invents a show, price or date *(proposed)*.
- **SC-007**: An admin can add a show and put it on sale in under 5 minutes without help *(proposed)*.
- **SC-008**: Every marketing email goes only to people with recorded, confirmed consent.

## Assumptions

- The band is based in the UK. Some sample shows are in the EU, so each show has its own currency.
- The albums, story, venues, dates and prices in the mock-up are placeholders. The owner will supply real content before launch.
- Fans do not need accounts. They use private links sent by email to reach their tickets, street team page and preferences.
- All admins have the same permissions.
- Tickets are general admission within each area. There is no seat map.
- Refunds and newsletters are handled in the payment provider and an email marketing tool. The site sends only transactional, confirmation and pre-sale emails.
- During local development, emails are saved as files and not sent.
- The band has the rights to use the supplied images, whose filenames suggest they were AI-generated.

## Out of Scope

Merch shop, press kit, sold-out waiting list, fan photo wall, ticket transfers and resale, seat maps, fan accounts, a newsletter editor, live payments and public hosting.

## Open Questions

| ID | Question | Needed before |
|---|---|---|
| Q-01 | Who is the legal seller of the tickets, and what are the refund terms? | Live payments |
| Q-02 | How long should orders, subscribers and admin records be kept? | Public launch |
| Q-03 | What are the street team rewards, and has the scheme been checked against UK email marketing rules? | Street team launch |
| Q-04 | Which AI model and Azure region will be used, and what is the monthly spending limit? | Connecting the real AI service |
| Q-05 | Which email service and hosting will be used? | Public launch |
| Q-06 | Are the proposed targets in Success Criteria acceptable? | Test specification approval |
