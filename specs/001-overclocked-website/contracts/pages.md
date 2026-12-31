# Page contract

The starting point is mock-up 9A: [blackout.html](../../../mockups/blackout.html), with its styles in [mono.css](../../../mockups/mono.css) and [modern.css](../../../mockups/modern.css).

## What to carry over

| Element | Value |
|---|---|
| Colours | Black `#0a0a0a`, white `#ffffff`, red `#e00b00` |
| Type | Archivo, self-hosted. Weight 900 at 125% width for headings, 400 for text |
| Photos | Band photos in black and white. Album covers turn to colour on hover, focus or playback |
| Shape | Square corners, thin rules, no gradients or shadows on controls |
| Rhythm | Mostly black, with one white section for tour dates |

Red is for the main action. White on red passes AA contrast for text. Red on black does not, so never use red for text on black.

## Pages

| Address | Purpose | Private link |
|---|---|---|
| `/` | Homepage | |
| `/shows/:slug` | Show details and ticket choice | |
| `/order` | Waiting for payment, tickets, or what went wrong | Yes |
| `/ticket` | One ticket with its code, and the setlist vote | Yes |
| `/street-team` | Link, progress and rewards | Yes |
| `/confirm`, `/unsubscribe` | Email actions. Each needs a button press, so email scanners cannot trigger it | Yes |
| `/privacy`, `/terms` | Owner-supplied text | |
| `/admin/*` | Sign in, dashboard, content, orders and door check-in | Admin session |

Private links look like `/ticket#<token>`. The page reads the token and sends it in the `Authorization` header.

## Homepage order

1. Menu: Tour, Band, Albums, Tickets
2. Band photo and name, with the next show, **Get tickets** and **Listen**
3. Tour dates (white)
4. Live photo
5. Band story
6. Albums
7. Bring us to your city
8. Mailing list
9. Footer: privacy, terms and contact

The chat button stays in the bottom corner, does not cover other controls, and opens a panel. It is not shown when the chat is off.

## States to design and test

| Area | States |
|---|---|
| Tour | Coming soon, pre-sale, on sale, low, sold out, cancelled, no shows |
| Ticket choice | Default, invalid code, just sold out, payment unavailable, test mode notice |
| Order | Checking payment, paid, expired, refunded, needs help, bad link |
| Forms | Default, sending, field error, too many attempts, done |
| Chat | Introduction, waiting, reply with actions, limit reached, unavailable |
| Door check-in | Ready, admitted, already admitted, wrong show, void, unknown, offline |
| Admin lists | Loading, empty, error, session ended |

## Interaction rules

- Every state is described in words, never by colour alone.
- Form input is kept after an error, and focus moves to the first problem.
- The chat panel and ticket choice return focus to where they were opened. Escape closes them.
- New chat replies and payment changes are announced to screen readers once.
- Animation stops when reduced motion is requested.
- Pages work at 320 pixels wide and at 400% zoom.

## Door check-in

Each ticket's QR code opens `/admin/check-in#<ticket token>` with a phone's ordinary camera. Staff must be signed in and have chosen tonight's show. The code can also be typed. The result fills the screen with a word and a symbol as well as a colour. Check-in needs a connection in this release, so take a printed guest list as a backup.
