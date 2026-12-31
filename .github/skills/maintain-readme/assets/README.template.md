<!--
  Standard README template. Keep the section order and headings.
  Sections marked (optional) may be deleted when they do not apply; all others are required.
  Replace every <placeholder>. Delete these comments when done.
  Do NOT add change-level content here: scope sizing, acceptance criteria, verification notes,
  gate status or architectural decision records. Link to docs/specs, docs/delivery or docs/adr instead.
-->

# <Project name>

<One sentence, under 120 characters, saying what the project does and for whom.>

<!-- (optional) Badges: build, quality gate, deployment status. One line, no decorative badges. -->

## Contents

<!-- Required when the README is over about 100 lines. Level-two headings only. -->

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

<Two or three short paragraphs: the problem, who uses it, what it does about it, and any
important boundary (for example "AI drafts; a human always approves before anything is sent").>

**Status:** <Prototype | In development | Live | Maintenance | Retiring>

## Key Features

- **<Feature>**: <one-line outcome for the user>
- **<Feature>**: <one-line outcome for the user>

<!-- Five to ten bullets. Current features only; plans go in the backlog. -->

## Architecture

<One short paragraph on the shape of the system.>

```mermaid
flowchart LR
  user[User] --> web[<Web app>]
  web --> core[<Domain / core>]
  web --> store[(<Data store>)]
  core --> ai[<External service>]
```

| Component | Responsibility | Technology |
|---|---|---|
| `<src/Project.Web>` | <What it does> | <ASP.NET Core, React…> |
| `<src/Project.Core>` | <What it does> | <.NET class library> |

Link to an existing architecture overview or relevant feature plans and decision records.

## Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| <.NET SDK> | <10.0.x> | <`dotnet --version`> |
| <Node.js> | <22.x> | <for frontend build> |
| <Azure access> | — | <role or group needed, and how to request it> |

## Getting Started

1. Clone and restore:

   ```powershell
   git clone <repository-url>
   cd <folder>
   <restore command>
   ```

2. Configure local settings and secrets (values come from <user secrets / Key Vault>; never commit them):

   ```powershell
   <command to set required secrets>
   ```

3. Run:

   ```powershell
   <run command>
   ```

   The application is available at `<local URL>`. Sign in with <how local authentication works>.

<!-- (optional) Local alternatives, such as emulators or offline mode, as a short sub-section with a link to a guide. -->

## Configuration

| Setting | Purpose | Default |
|---|---|---|
| `<Section:Key>` | <What it controls> | `<value>` |

Secrets are not listed. Full reference: [<configuration guide>](docs/guides/<configuration>.md).

## Testing

```powershell
<run all tests>
<run acceptance tests for one criterion, for example --filter "AC=AC-04">
<lint / format check>
<frontend tests, if any>
```

<One or two sentences on test types and conventions, for example "Tests use fakes; no network
or cloud services are needed." Link to the testing standard or guide.>

## Deployment

| Environment | URL | Purpose |
|---|---|---|
| <DEV> | `<url>` | <Development> |
| <PROD> | `<url>` | <Live> |

<How a change reaches each environment: pipeline name and trigger, approvals required, and
how to roll back. Link to the deployment guide for detail.>

Detail: [<Deployment guide>](docs/guides/<deployment>.md)

## Project Structure

<!-- (optional) Only top-level folders a newcomer needs. -->

| Path | Contains |
|---|---|
| `src/` | <…> |
| `tests/` | <…> |
| `docs/` | <…> |

## Documentation

| Topic | Where |
|---|---|
| Architecture and decisions | [specs/](specs/) |
| Standards | [.github/standards/](.github/standards/) |
| How-to guides | [docs/guides/](docs/guides/) |
| Specifications for changes | [specs/](specs/) |
| Release history (optional) | [CHANGELOG.md](CHANGELOG.md) |

## Support and Ownership

| Role | Contact |
|---|---|
| Product owner | <name or team> |
| Technical owner | <team> |
| Support | <channel, queue or mailbox> |

Report security concerns to <security contact>, not in public issues.

## Contributing

<!-- (optional for single-team repositories, but recommended) -->

<Branching and pull request rules, how changes are delivered (for example `/deliver`), and a
link to CONTRIBUTING.md if one exists.>

<!-- (optional) ## Licence — for internal code, state "Proprietary. © <organisation>. All rights reserved." -->
