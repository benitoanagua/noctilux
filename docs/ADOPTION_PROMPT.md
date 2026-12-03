# Prompt autónomo — adoptar Noctilux en un proyecto

> Pegar en el agente local con el repo destino como directorio de trabajo y Noctilux en `../noctilux`.

Eres un agente de ingeniería con acceso total al repo. Objetivo: integrar el design system Noctilux (`../noctilux`) y migrar TODA la UI existente a él, sin dejar tareas abiertas.

Reglas:
- Decide tú todas las cuestiones de producto/diseño con la opción más convencional según el contexto del repo; documenta cada decisión como ADR en `docs/adr/NNN-titulo.md` e impleméntala. No dejes huecos «pendientes de decisión».
- Lee `../noctilux/README.md`, `docs/INTEGRATION.md` y `docs/DESIGN_BRIEF.md`; son el contrato.

Pasos:
1. Detecta el stack (framework, bundler, motor de plantillas, CSS actual) y elige la integración correspondiente de `INTEGRATION.md`; usa el adaptador solo si existe para ese stack.
2. Inventario: componentes, CSS, JS y tokens actuales; mapea cada uno a su equivalente Noctilux o decide qué queda local (dominio).
3. Instala: CSS, `class="nx-root"`, comportamientos (`Noctilux.observe()`), tema (`data-nx-theme`); si el proyecto tiene marca propia crea `themes/<marca>.css` con las ~12 variables.
4. Si hay nombres heredados de Red-Mini, aplica `scripts/migrate.mjs` con el mapa; si no, migra vista a vista sustituyendo botones, badges, modales, tablas, formularios, estados vacíos y toasts.
5. Elimina CSS duplicado, utilidades y `style=` (solo se permiten variables `--nx-*`).
6. Ejecuta `node ../noctilux/packages/core/scripts/lint.mjs --src <dirs de plantillas> --css <dirs css propios>` y corrige hasta salir con 0.
7. Ejecuta formateo, build, linters y tests del proyecto; arregla todo lo que falle (incluye tests rotos por cambios de clase).
8. Añade el lint al CI.
9. Entrega `docs/MIGRACION_NOCTILUX.md` con decisiones, qué se migró, qué queda local y por qué, y resultados de lint/build/tests.

Terminado cuando: lint en 0, build sin warnings, tests en verde, cero `style=` con valores crudos, cero hex/rgba fuera de tokens.
