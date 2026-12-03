# Repository structure and file ownership

This document defines where new material belongs and how existing artifacts should be maintained.

## Canonical source tree

- `packages/core/src/css/tokens.css`: only source of shared design tokens.
- `packages/core/src/css/base.css`: resets, root and shared typography/base behavior.
- `packages/core/src/css/components/`: low-level reusable UI controls.
- `packages/core/src/css/patterns/`: opt-in layout compositions and UI Recipes.
- `packages/core/src/css/themes/`: theme overrides; do not fork the token system.
- `packages/core/src/js/`: framework-agnostic behavior.
- `packages/phoenix/`: HEEx/LiveView adapter only.
- `packages/react/`: React adapter only.
- `docs/`: decisions, contracts, integration and migration guidance.
- `examples/`: illustrative applications and manual visual fixtures.
- `packages/core/dist/`: generated files only.

## Rules

1. Never edit `dist/` directly. Build from `src/`.
2. Keep examples self-contained, but do not treat copied bundles as canonical.
3. Add CSS patterns as separate opt-in assets; do not increase the default bundle without a reason.
4. Use a token alias only for compatibility. New styles should use the canonical token.
5. Do not move Red-Mini modules into core merely because they share class names or colors.
6. Do not delete migration-map entries or legacy compatibility until consumer references have been scanned and verified.
7. A class mapping is not proof that source and target behavior are equivalent. Verify markup, variants, states and accessibility before applying codemods.
8. Record package ownership and integration instructions whenever a new adapter is added.

## Classification

| Kind of file | Destination |
|---|---|
| Shared color/spacing/radius/type value | `core/src/css/tokens.css` |
| Button, input, badge, dialog, basic table | `core/src/css/components/` |
| Checkout form, dashboard overview, destructive confirmation | `core/src/css/patterns/` as a recipe |
| Phoenix function component / LiveView integration | `packages/phoenix/` |
| React wrapper / hook | `packages/react/` |
| Chat, CMS, broadcast, media, auth, user or admin business behavior | Consumer application |
| Design decision / adoption guide | `docs/` |
| Generated minified CSS or JS | `core/dist/` through build only |
