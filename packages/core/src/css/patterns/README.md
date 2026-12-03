# Patrones opt-in

Los archivos de este directorio no se incluyen en `noctilux.css` automáticamente. Se copian a `dist/patterns/` durante `npm run build` y cada aplicación los importa solo cuando adopta la composición correspondiente.

- `dashboard-shell.css`: shell de navegación/dashboard. Puede reemplazar piezas de layout locales; no mezclarlo a ciegas con otro sidebar.
- `ui-recipes.css`: patrones transversales de data table, form flow, confirmation, dashboard overview y resource picker. El contrato de uso y estados está en `docs/UI_RECIPES.md`.

Los estilos de dominio (chat, broadcast, CMS, sync, media, usuarios y administración) permanecen en los proyectos consumidores.
