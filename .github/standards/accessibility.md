# Accessibility Standard

| Property | Value |
|---|---|
| Standard ID | `accessibility` |
| Version | `0.2.0` |
| Scope | User interfaces and user-facing documents |
| Related standards | [Testing](testing.md), [Requirements](requirements.md) |

Use this standard when specifying, designing, implementing and verifying a user interface.
`MUST` denotes a requirement; `SHOULD` denotes a recommendation. Apply applicable legal and
organisational requirements in addition to this standard; verify their applicability.
Increment the version when amending this standard; retain rule IDs and do not reuse retired IDs.

## Conformance

| ID | Rule |
|---|---|
| A11Y-01 | User interfaces MUST conform to WCAG 2.1 Level AA. New or substantially changed interfaces SHOULD also meet the WCAG 2.2 AA additions. |
| A11Y-02 | Accessibility findings MUST identify the applicable success criterion and describe the barrier and its impact. |

## Structure and semantics

| ID | Rule |
|---|---|
| A11Y-10 | Pages MUST use semantic HTML, an appropriate language, landmarks, a logical heading hierarchy and properly marked-up lists and tables. Prefer native elements to ARIA where they meet the need. |
| A11Y-11 | Pages MUST provide a way to bypass repeated navigation, such as a skip link to the main content. |
| A11Y-12 | Meaningful images MUST have text alternatives; decorative images and icons MUST be hidden from assistive technology. |

## Keyboard and focus

| ID | Rule |
|---|---|
| A11Y-20 | Every function MUST be operable by keyboard in a logical order without keyboard traps. |
| A11Y-21 | Keyboard focus MUST be visible and not obscured; do not remove its indicator without an equivalent replacement. |
| A11Y-22 | Manage focus for dynamic content where needed and announce important updates to assistive technology. |

## Forms, errors and visual design

| ID | Rule |
|---|---|
| A11Y-30 | Form controls MUST have accessible labels; provide visible labels and instructions appropriate to the control before input. |
| A11Y-31 | Errors MUST be described in text and programmatically associated with the relevant field. Preserve user input where possible. |
| A11Y-40 | Status and outcomes MUST NOT rely on colour alone. |
| A11Y-41 | Text and essential non-text elements MUST meet applicable AA contrast requirements in each supported theme. |
| A11Y-42 | Reading content MUST reflow at 400% zoom without loss of information or functionality, and interfaces MUST respect reduced-motion preferences where applicable. |

## Verification

| ID | Rule |
|---|---|
| A11Y-50 | Changed pages MUST pass applicable automated accessibility checks without serious or critical violations. If tooling is unavailable or checks are not run, report this as unverified, not as passing. |
| A11Y-51 | Check changed journeys using keyboard-only interaction. For significant UI changes, include a screen-reader smoke test or report it as unverified. |

Automated checks cannot establish conformance on their own. Record findings and manual checks
performed or outstanding with the change; use the [testing guide](../../docs/guides/testing-and-verification.md)
for existing commands. Do not assume an accessibility scanner is installed.
