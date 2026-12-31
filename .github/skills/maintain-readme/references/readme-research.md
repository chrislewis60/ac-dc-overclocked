# README Research and Rationale

Why the standard README format looks the way it does, and where content that does not belong in
a README should go instead.

## Sources Reviewed

| Source | Key takeaway used |
|---|---|
| [GitHub Docs: About READMEs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes) | A README says what the project does, why it is useful, how to get started, where to get help and who maintains it. GitHub generates an outline from headings, so consistent headings matter. |
| [Standard Readme specification](https://github.com/RichardLitt/standard-readme/blob/main/spec.md) | Fixed section order and titles; a one-line description under 120 characters straight after the title; a table of contents for READMEs over 100 lines; no broken links; code examples linted like the code. |
| [Make a README](https://www.makeareadme.com/) | Description, features, installation with explicit steps and requirements, usage with examples, support, contributing (including how to run tests), project status. Move long material to other documentation rather than cutting it. |
| [Diátaxis](https://diataxis.fr/) | Separate tutorials, how-to guides, reference and explanation. The README is an entry point that orients and links; deep how-tos and reference belong in their own documents. |
| [GOV.UK Service Manual: documenting code](https://www.gov.uk/service-manual/technology/making-source-code-open-and-reusable) and GDS way | Explain what the code is for, how to run and test it, and how it is deployed, so another team can pick it up. |
| [Michael Nygard: Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) and [adr.github.io](https://adr.github.io/) / [MADR](https://adr.github.io/madr/) | Decisions are recorded as small, numbered, immutable records beside the code, superseded rather than edited. |
| [Keep a Changelog](https://keepachangelog.com/) | Release history is a separate, human-readable file, not README prose. |
| [C4 model](https://c4model.com/) | A single context or container diagram is the right level for a README; component detail belongs in architecture documentation. |

## Common Traits of Good READMEs

1. **Answer "what is this?" in the first screen**: name, one-line description, short overview, status.
2. **Fixed, predictable headings** so readers and tools find the same thing in every repository.
3. **Copy-pasteable, tested steps** from clone to running, with prerequisites and expected results.
4. **Testing and deployment are first-class**, not hidden in a wiki.
5. **Short and linked**: the README orients; guides, reference and decisions live elsewhere.
6. **Current state only**: no history, run logs or verification diaries; those age immediately.
7. **Ownership and support** are explicit, including how to report security issues privately.

## The Standard Format

See the [template](../assets/README.template.md). Required sections in order:

| # | Section | Required | Answers |
|---|---|---|---|
| 1 | Title and one-line description | Yes | What is it? |
| 2 | Contents | Over ~100 lines | Where is everything? |
| 3 | Overview (with status) | Yes | Why does it exist, who is it for, is it live? |
| 4 | Key Features | Yes | What can it do today? |
| 5 | Architecture | Yes | How is it put together? Where are the decisions? |
| 6 | Prerequisites | Yes | What do I need first? |
| 7 | Getting Started | Yes | How do I run it locally? |
| 8 | Configuration | Yes, if configurable | What can I change, and where do secrets come from? |
| 9 | Testing | Yes | How do I prove it works? |
| 10 | Deployment | Yes | How does it reach each environment, and how is it rolled back? |
| 11 | Project Structure | Optional | Where is the code? |
| 12 | Documentation | Yes | Where are the deeper documents? |
| 13 | Support and Ownership | Yes | Who do I ask? |
| 14 | Contributing | Recommended | How do I change it? |
| 15 | Licence | Optional | May I reuse it? |

## Recording Architectural Decisions Instead

Ongoing architectural decisions do not belong in the README because the README states only the
current shape. Record them as follows:

| What | Where | How |
|---|---|---|
| Significant decision (new service or data store, layering, integration pattern, AI use in decisions, authentication, data residency) | `specs/<feature>/adr-*.md` | Follow ARC-09 and the constitution: context, decision, rationale, alternatives, consequences, related decisions and status. Link from the plan and tasks. |
| Changing a past decision | Relevant feature ADR | Record supersession and the new decision without erasing its history. |
| Resulting current architecture | Existing architecture description and relevant feature plans | Update affected descriptions in the same change (ARC-10). |
| Smaller design choices within a change | Specification "Decisions" section, or the run log | Promote to an ADR if it later proves significant. |
| Accepted risks | Established project risk or review record, where available | Record the evidence and decision without inventing an owner or approval. |

Link to the relevant feature decision or index when available.

## Change-Level Content

Scope sizing, acceptance criteria, verification notes and gate status describe one change at one
point in time. They live with that change:

| Content | Location |
|---|---|
| Scope, acceptance criteria, decision tables, open questions | Relevant feature specification in `specs/` |
| Test and browser verification, screenshots and review decisions | Relevant feature or review record, where maintained |

The README may link to a feature specification when a reader needs it, but does not reproduce it.
