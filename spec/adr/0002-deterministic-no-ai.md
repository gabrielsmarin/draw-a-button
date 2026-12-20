# 0002. Deterministic rules, no AI in the core

Status: accepted · 2026-12-20

## Context
The same sketch and colour should always give the same system, so teams can review, test and version it.

## Decision
Shape reading and colour derivation are plain geometry and WCAG maths. AI can call the library (see the planned MCP package) but never sits inside it.

## Consequences
Results are testable and reproducible. Shape reading stays limited to square, rounded and pill until a rule covers more.
