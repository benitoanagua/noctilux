# ADR-001 — Extracción de Noctilux desde Red-Mini

**Estado**: aceptado. **Contexto**: Red-Mini (Phoenix 1.8/LiveView 1.1, CSS vanilla) acumuló un sistema visual propio (tokens `--wa-*`, ~3.6k líneas CSS, átomos/moléculas HEEx). Se necesita reutilizarlo en cualquier tecnología web, empezando por proyectos Elixir.

## Decisiones (opción convencional salvo nota)
1. **Núcleo agnóstico + adaptadores finos.** CSS + tokens + JS vanilla en `packages/core`; Phoenix y React como adaptadores opcionales. Alternativa descartada: Web Components (acopla a Shadow DOM y complica SSR/temas) — pueden añadirse como adaptador futuro sin tocar el núcleo.
2. **Nombre y namespace: Noctilux, prefijo `nx-`/`--nx-*`.** Evita colisiones con CSS ajeno (el original usaba `.btn`, `.card`, `--wa-*`). Se eliminó el sufijo `-vibrant` de los nombres (302 clases, 0 colisiones).
3. **Reset y tipografía acotados a `.nx-root`.** Antes eran globales (`*`, `body`, `h1-h3`, `a`) y rompían apps anfitrionas.
4. **Canales RGB en tokens** (`--nx-accent-rgb`) en lugar de rgba hardcodeado (>100 repeticiones de `rgba(37,211,102,x)`); habilita temas con ~12 variables.
5. **Comportamientos por atributos `data-nx-*` + CustomEvents**, en lugar de hooks LiveView. El hook de Phoenix queda como envoltorio de 20 líneas.
6. **Sin dependencia de librería de iconos** (antes Lucide obligatorio).
7. **Generación desde `tokens.css`**: `tokens.json` y preset de Tailwind se derivan en el build (una sola fuente).
8. **Lint ejecutable en Node** (`scripts/lint.mjs`), independiente del stack.
9. **Codemod** (`scripts/migrate.mjs` + `docs/redmini-migration-map.json`) para migrar proyectos que usen los nombres antiguos.
10. **Excluido** todo lo de dominio: chat, difusiones, CMS, bot, login, medios, logs, usuarios, y las reglas `chat/media-picker/wizard` del shell.

## Bugs corregidos al extraer
- Tokens usados y nunca definidos: `--wa-card-surface`, `--wa-text-dim`, `--wa-divider-subtle`, `--wa-surface-rgb` (esta producía `rgba(var(--x), .85)` inválido en el toast).
- Colores fuera del sistema: `#ffb400`, `#B91C1C`, `#f15c6d`, `rgba(234,51,35,…)`, `rgba(239,68,68,…)`, grises `18/22/45`.
- `SortableList` mutaba `style` inline y emitía un evento fijo `reorder_options`; ahora usa clases y `nx:reorder`.
- Avatar y toggle estaban definidos en archivos de páginas (`template-support`, `users`, `messages`); ahora son componentes propios.
- Textura de ruido no desactivable → `data-nx-noise="off"`.

## Deuda conocida
- ~98 `!important` heredados en el bundle (150 en todo Red-Mini). Resolver con `@layer` en v0.2.
- Los componentes aún usan tamaños en px literales; migrar a `--nx-text-*`.
- Radios sueltos (4/6/8/10/14/16/20px) por unificar en `--nx-radius-*`.
- Sin tests de componentes Phoenix/React (solo hay tests de comportamientos con jsdom).
- Sin verificación visual automatizada (no hubo navegador en el entorno de extracción).
