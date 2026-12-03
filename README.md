# Noctilux

Design system oscuro, plano y de alta densidad (acentos con glow, Geist, radio 12px). **Agnóstico de tecnología**: el núcleo es CSS puro + tokens + comportamientos en JS vanilla; funciona igual en HTML estático, Phoenix/LiveView, Rails, Django, Laravel, htmx, React, Vue, Svelte, Astro o Tailwind. Extraído de Red-Mini.

```
packages/
  core/      noctilux (npm)        CSS + tokens + behaviors + Tailwind preset   ← lo único obligatorio
  phoenix/   noctilux (hex)        Componentes HEEx + hooks LiveView
  react/     @noctilux/react       Componentes React/TSX finos
examples/html/                     Catálogo en HTML puro (abrir index.html)
docs/                              Brief de diseño, integración por stack, ADR, migración
```

## Principios

1. **CSS primero.** Cualquier stack consume clases `nx-*`; los adaptadores son azúcar opcional (≈100 líneas c/u).
2. **Cero colisión.** Todo lleva prefijo `nx-` / `--nx-*`; el reset y la tipografía solo actúan dentro de `.nx-root` (no se pisa el CSS de la app anfitriona).
3. **Tokens como fuente de verdad.** `tokens.css` → `dist/tokens.json` + preset Tailwind. Cambiar de marca = ~12 variables (ver `themes/`).
4. **Comportamiento por atributos.** `data-nx-modal-open`, `data-nx-limit`, `data-nx-sortable`, `data-nx-toggle`, `data-nx-toast`; eventos DOM `nx:reorder`, `nx:toggle`, `nx:dismiss`. Sin dependencia de ningún framework (ni siquiera de Lucide: los iconos son slot libre).
5. **Contrato verificable.** `node scripts/lint.mjs` falla ante `style=` crudo, utilidades, hex/rgba fuera de tokens, variables o clases sin prefijo.

## Inicio rápido (cualquier stack)

```html
<link rel="stylesheet" href="noctilux.css">           <!-- o: import "noctilux/css" -->
<body class="nx-root">
  <button class="nx-btn nx-btn-primary" data-nx-modal-open="#m">Abrir</button>
  …
  <script src="noctilux.iife.js"></script><script>Noctilux.observe()</script>
</body>
```

Guías por stack en `docs/INTEGRATION.md`. Catálogo: `examples/html/index.html`.

## Desarrollo

```bash
cd packages/core && npm i && npm run build && npm run lint && npm test
```
