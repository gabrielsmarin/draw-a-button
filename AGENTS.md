# AGENTS.md

How an AI agent should read and change this repository.

- `packages/core` is pure functions. Entry: `sketchToButton(points, colour, { background })`. Outputs: `flatTokens`, `toDTCG`, `toContract`, `toMarkdown`, `toCSS`.
- The contract follows Component Contract v0.1 (`spec/component-contract/0.1/`). Run `checkContract()` before proposing output changes.
- Never weaken a contrast rule to make a colour pass. Move the colour instead (see `system.js`).
- Run `pnpm test` before opening a PR. Add a test for every new shape or rule.
- Decisions: `spec/adr/`. Do not add AI calls to the core (ADR 0002).
