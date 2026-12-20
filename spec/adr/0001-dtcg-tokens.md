# 0001. Export tokens in the W3C DTCG format

Status: accepted · 2026-12-20

## Context
People will take the output into Figma Variables, Tokens Studio, Style Dictionary or their own pipeline. Each has its own format.

## Decision
The core emits tokens in the Design Tokens Community Group format (`$type`, `$value`). A flat map (`component.button.*`) stays in the contract for readability.

## Consequences
One format to maintain; converters live outside the core. If DTCG changes, only `toDTCG` changes.
