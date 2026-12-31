# 0005: Use admin sessions and signed private links

- **Status**: Accepted by Chris Lewis (product owner)
- **Date**: 2026-12-31

## Context

A few band members need admin access. Fans need to reach their tickets and preferences without the effort of an account.

## Decision

**Admins** are created from the command line and sign in with an email and password. Passwords are hashed with `scrypt`. Sessions are stored on the server and identified by a secure, HTTP-only, same-site cookie. State-changing requests must also come from the site's own address.

**Fans** use emailed links containing a token signed with a server secret. Each token names one purpose and one record. The token comes after `#`, so browsers do not include it in requests or referrers. Confirmation links expire after 7 days *(proposed)*. Ticket and unsubscribe links last as long as they are needed.

**Local exception**: in development only, the admin cookie is not marked secure and uses a different name, so door check-in can be tried from a phone over plain HTTP on the home network. The app must refuse to use this setting in production.

## Consequences

- No fan passwords to protect or reset.
- Anyone with a ticket link can use that ticket, as with a paper one. The first scan wins.
- Changing the signing secret breaks every existing link, so it must be backed up securely. The app supports one previous secret to allow a planned change.
- Admin accounts have no second sign-in step. Add one, or a hosted sign-in service, before public launch.

## Alternatives considered

- **Fan accounts**: more effort for fans and more personal data to protect.
- **Hosted sign-in service**: stronger, but another service to set up before hosting is chosen.
- **Browser-stored tokens for admins**: easier to steal than a protected cookie.
