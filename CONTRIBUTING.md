# Contributing

Thanks for helping. Draw a Button is small on purpose: one component, deterministic rules, accessible output.

1. Open an issue first for anything bigger than a fix (use the "New shape or rule" template).
2. `pnpm install`, then `pnpm test`.
3. Keep the core free of DOM and network code. Rendering belongs in `packages/element` or `apps/`.
4. Any change to the output (tokens, contract, Markdown) needs a test and a changeset (`pnpm changeset`).
5. Write in plain English, sentence case, no jargon in user-facing text.

Decisions live in `spec/adr/`. Add one when you change how something works.
