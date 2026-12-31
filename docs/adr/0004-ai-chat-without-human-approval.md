# 0004: Let the AI chat answer fans without human approval

- **Status**: Accepted by Chris Lewis (product owner)
- **Date**: 2026-12-31
- **Exception to**: rule AIE-08 in the [AI engineering standard](../../.github/standards/ai-engineering.md)

## Context

The owner wants a chat that answers questions using knowledge of the band "in the best way it can, without needing human approval". Rule AIE-08 requires recorded human review before AI output reaches an external recipient. A live chat cannot meet that rule.

## Decision

Make an exception for this chat only. The Azure OpenAI model answers directly, with these controls in place of per-message review:

- It is always labelled as an AI that can make mistakes.
- It receives only published band facts, albums and shows, which a person has written and published.
- It has no access to personal data and cannot change anything.
- Replies are checked for shape, length, links and valid actions before being shown.
- Changes to its instructions or model must pass an evaluation set, and a person reviews the launch results.
- Use is limited per visitor and per day, and an admin can turn it off at once.
- Messages are not stored by the site, and the AI service is told not to store them.

## Consequences

- Fans get immediate, natural answers.
- Some answers will be wrong or off-tone, and nobody will see them first. The band's reputation carries that risk.
- Not storing messages protects privacy, but makes complaints harder to investigate.
- The chat costs money to run. A spending alert is needed in Azure.

## Alternatives considered

- **AI chooses from approved answers**: meets the rule, but the owner preferred natural replies.
- **Ordinary FAQ**: safest and free, but less memorable.
- **AI with access to orders**: more helpful, but exposes personal data to mistakes and attacks.
