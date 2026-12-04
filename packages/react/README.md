# @noctilux/react

Adaptador fino para componer con las clases y comportamientos de Noctilux. No agrega CSS ni prescribe pantallas.

- `Button`, `Badge`, `Progress`, `StatCard`, `EmptyState`, `Avatar`, `Toggle` emiten clases `nx-*`.
- `Modal` mantiene el foco dentro, cierra con Escape/backdrop, vuelve inerte el contenido exterior, bloquea el scroll de fondo y restaura el foco/estado previo al cerrar. Requiere `label` o `labelledBy` para nombrar el diálogo.
- `Progress` y `StatCard` restringen sus variantes a las clases visuales disponibles.
- Los datos, permisos, workflows y la composición final permanecen en la aplicación consumidora.

El CSS se importa desde `noctilux`; este paquete solo ofrece integración React.
