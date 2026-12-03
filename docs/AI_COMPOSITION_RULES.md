# Reglas de composición para desarrolladores y agentes de IA

Este documento es un contrato operativo. Debe consultarse antes de crear una abstracción, modificar estilos compartidos o generar una interfaz.

## 1. Empezar por la tarea

Antes de escribir código, identificar:
- Qué intenta completar el usuario.
- Qué información necesita para decidir o actuar.
- Qué estados puede atravesar el flujo.
- Qué restricciones de accesibilidad, responsive y contexto existen.
- Qué parte pertenece al dominio de la aplicación.

No comenzar buscando un componente que coincida con el nombre de la pantalla.

## 2. Orden de decisión

1. **Composición local:** si el caso es específico de una aplicación, resolverlo allí.
2. **Semántica existente:** reutilizar HTML y comportamiento accesible ya disponible.
3. **Tokens:** aplicar restricciones visuales compartidas.
4. **Recipe:** partir de una recipe si resuelve una tarea realmente equivalente.
5. **Nueva abstracción:** proponerla solo con evidencia de repetición y beneficio transversal.

No agregar una primitive, prop o variant solo para evitar unas pocas líneas de composición local.

## 3. Contrato visual

- Usar variables `--nx-*` cuando exista un token adecuado.
- No introducir paletas, escalas de espaciado o radios paralelos sin una decisión documentada.
- Mantener los estilos opt-in cuando pertenezcan a una recipe.
- No editar `dist/` manualmente.
- No asumir que una clase CSS compartida implica equivalencia de comportamiento.

Ver [DESIGN_BRIEF.md](DESIGN_BRIEF.md).

## 4. Contrato de comportamiento y accesibilidad

Toda composición debe definir, cuando corresponda:
- HTML semántico y nombres accesibles.
- Orden y operación por teclado.
- Foco visible y gestión/restauración del foco en overlays.
- Relaciones entre campos, instrucciones y errores.
- Estados disabled, busy, loading, empty, error, success y selected.
- Contraste, zoom y adaptación a viewport estrecho.
- Respeto por `prefers-reduced-motion`.

No implementar una interacción solo con CSS si requiere estado, teclado o semántica.

## 5. Contrato de recipes

Una recipe debe documentar:
- JTBD o tarea que resuelve.
- Cuándo usarla y cuándo no.
- Estructura de composición sugerida.
- Estados y transiciones relevantes.
- Requisitos de accesibilidad.
- Slots o puntos de extensión.
- Responsabilidades que permanecen en la aplicación.
- Ejemplo y estrategia de verificación.

Una recipe no debe apropiarse de fetching, autorización, persistencia, validación de negocio ni eventos de dominio.

## 6. Límites de dominio

Permanecen en la aplicación consumidora: chat, CMS, broadcast, media, autenticación, usuarios, administración, permisos, reglas comerciales, datos, integraciones y workflows.

No mover código al core por compartir colores, nombres de clases o estructura HTML.

## 7. Reglas para agentes

Los agentes deben:
- Inspeccionar el código y contratos existentes antes de proponer cambios.
- Explicar qué tarea y estados resuelve la composición.
- Preferir cambios pequeños y reversibles.
- No inventar APIs, tokens, clases ni métodos.
- No generar una abstracción compartida sin justificar reutilización.
- No eliminar compatibilidad ni migraciones sin buscar referencias.
- Mantener lógica de negocio y datos en la aplicación.
- Informar qué pruebas ejecutaron y cuáles no pudieron ejecutar.

## 8. Contrato ejecutable

El contrato canónico para agentes y herramientas vive en:

- `packages/core/src/contracts/composition-rules.json`: reglas, orden de decisión, límites de dominio, requisitos de accesibilidad y gate de aceptación.
- `packages/core/src/contracts/composition-rules.schema.json`: JSON Schema Draft 2020-12 para consumidores que quieran validar o interpretar el contrato.
- `packages/core/scripts/validate-composition-contract.mjs`: validaciones del repositorio ejecutadas durante `npm run lint`.

El build publica ambos archivos en `dist/contracts/` y el paquete los expone mediante `noctilux/composition-rules` y `noctilux/composition-rules.schema`. Los archivos de `dist/` son generados: la fuente editable está en `src/contracts/`.

Para proponer una nueva recipe puede utilizarse esta plantilla YAML como checklist de revisión; no reemplaza el contrato JSON ni constituye una API runtime:

```yaml
name: descriptive-task-name
jtbd: "Qué necesita lograr el usuario"
evidence:
  consumers: []
  repeated_contexts: 0
when_to_use: []
when_not_to_use: []
composition:
  structure: []
states: []
accessibility: []
extension_points: []
application_owned:
  - data
  - authorization
  - domain_validation
verification: []
```

## 9. Gate de aceptación

Antes de dar por terminada una composición, verificar:
- Resuelve la tarea completa, no solo la apariencia inicial.
- Tiene estados de éxito y fallo definidos.
- Funciona con teclado y tecnologías de asistencia.
- Usa tokens cuando corresponde sin bloquear estilos locales legítimos.
- No duplica una abstracción existente.
- No traslada dominio al core.
- Tiene pruebas o evidencia manual descrita.
