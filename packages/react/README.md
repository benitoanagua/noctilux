> **Legacy compatibility package:** React is not a first-class Noctilux runtime target. This package remains available during migration for existing consumers; new renderer work targets Flutter Desktop, Jetpack Compose Android and Uno Platform WebAssembly.

# @noctilux/react

Adaptador React para componer con las clases, comportamientos y contratos de Noctilux. No agrega una identidad visual alternativa ni ejecuta operaciones de negocio.

## Componentes

- `Button`, `Badge`, `Progress`, `StatCard`, `EmptyState`, `Avatar` y `Toggle` emiten clases `nx-*`.
- `Modal` mantiene el foco dentro, cierra con Escape/backdrop, vuelve inerte el contenido exterior, bloquea el scroll de fondo y restaura el foco/estado previo al cerrar. Requiere `label` o `labelledBy` para nombrar el diálogo.
- `Progress` y `StatCard` restringen sus variantes a las clases visuales disponibles.

## Experience Artifact renderer

`ExperienceRenderer` materializa en React la presentación declarada por un Experience Artifact v0.2.0 para un `flowId` y `currentStateId` concretos.

```tsx
import { ExperienceRenderer } from "@noctilux/react";
import experience from "./experience.json";
import conventions from "./noctilux.conventions.json";

<ExperienceRenderer
  artifact={experience}
  flowId="inspect-product"
  currentStateId="browsing"
  projectConventions={conventions}
  collections={{ "product-results": [{ "product-name": "Desk lamp" }] }}
  fieldValues={{ "product-search": "desk" }}
  onFieldChange={(fieldId, value) => updateField(fieldId, value)}
  onAction={({ actionId, transition, item }) => {
    // La aplicación ejecuta la operación y decide cuándo avanzar el estado.
  }}
/>
```

- Renderiza únicamente las superficies presentadas por el estado actual.
- Materializa `group`, `text`, `field`, `collection`, `action`, `media` y `separator`.
- Las colecciones reciben datos de la aplicación en `collections`, indexados por ID de colección; los valores de cada fila se indexan por ID de elemento del `item_template`.
- Las fuentes de media se entregan mediante `mediaSources` o como valor del elemento dentro de la fila.
- Solo aparecen acciones con una transición de salida desde el estado actual. El callback recibe el ID, la transición resuelta y, si corresponde, el registro de colección.
- Los campos son de solo lectura si no se proporciona `onFieldChange`; los botones se deshabilitan si no se proporciona `onAction`.
- `translateExperienceToReact` devuelve el elemento React, errores de validación y diagnósticos de traducción. Media sin fuente, layouts overlay, reglas collapse-secondary y superficies dialog/overlay se reportan explícitamente; no se inventan comportamientos.

La aplicación consumidora sigue siendo responsable de datos, permisos, navegación, operaciones, persistencia y ciclo de vida del estado. El renderer no ejecuta acciones ni cambia el estado actual.

## Distribución

El build de `packages/core` genera `dist/index.js` (ESM) y `dist/index.cjs` (CommonJS) para este paquete. React y `noctilux` se mantienen como peer dependencies; las declaraciones TypeScript se publican como `dist/index.d.ts`. El CSS se importa desde `noctilux`.
