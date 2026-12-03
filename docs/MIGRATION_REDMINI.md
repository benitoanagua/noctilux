# Migrar Red-Mini (u otro proyecto con los nombres antiguos) a Noctilux

1. Construir el núcleo: `cd packages/core && npm i && npm run build`.
2. Dry-run del codemod: `node packages/core/scripts/migrate.mjs docs/redmini-migration-map.json ../red-mini/lib ../red-mini/assets/css`.
   Revisar y repetir con `--write`. Reescribe clases en `class="…"`/`class={[…]}` y `var(--wa-*)`→`var(--nx-*)`.
3. Sustituir `RedMiniWeb.Components.Atoms/Molecules` por `Noctilux.Components` (las variantes viven en strings de mapas y el codemod no las toca). Cambios de API: `Molecules.stats_card variant` → `stat_card tone`; `status_toggle variant="teal"` → `"accent"`; `page_header`, `empty_state` y `modal` conservan firma.
4. Reemplazar los `@import` de `variables.css`, `main.css` y `components/*` por `noctilux.css` (+ `patterns/dashboard-shell.css`). Mantener localmente `sidebar`, `bot`, `broadcasts`, `cms`, `logs`, `users`, `admins`, `overview`, `settings`, `pages/*`, `components/{sync,media,videos,template-support}.css`, ya convertidos por el codemod.
5. Poner `class="nx-root"` en `<body>`; reemplazar hooks locales por `NoctiluxHooks` y `data-reorder-event="reorder_options"` en la lista CMS.
6. Eliminar los 9 `style=` y las utilidades (`mt-6`, `grid`, `hidden`) con clases semánticas; `node packages/core/scripts/lint.mjs --src lib --css assets/css` debe salir en 0.
7. `mix compile --warnings-as-errors && mix test` + revisión visual (dashboard, CMS, difusiones, modales, toasts).
