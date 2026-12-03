# Noctilux — contrato visual y de interacción

Este documento define restricciones compartidas para mantener una identidad visual y una experiencia de interacción coherentes. No es una especificación de pantallas ni una lista de componentes obligatorios.

La identidad de UI y la filosofía de UX de Noctilux son únicas. No se ofrecen como temas, skins o modos intercambiables. Las adaptaciones necesarias para distintos dispositivos, contenidos y necesidades de accesibilidad deben preservar la misma identidad.

## Principios visuales

1. **Tokens antes que valores arbitrarios.** Usar variables `--nx-*` para color, espaciado, tipografía, geometría y movimiento cuando exista un token adecuado. Las excepciones locales deben ser intencionales.
2. **Clases semánticas.** En superficies que adopten el contrato completo, preferir clases semánticas `nx-*` frente a utilidades dispersas. No imponer esta regla a código de dominio o integraciones que no hayan adoptado el contrato.
3. **Estilos dinámicos acotados.** Permitir variables CSS dinámicas para valores calculados (por ejemplo, progreso); evitar estilos inline como sustituto de reglas compartidas.
4. **Geometría coherente.** Usar la escala de radios, bordes y elevación existente. Evitar crear escalas paralelas para una sola pantalla.
5. **Jerarquía informativa.** Hacer que la información principal, acciones, metadatos y estados se distingan por jerarquía tipográfica y espacial.
6. **Densidad contextual.** La densidad puede responder a la tarea y al contexto, pero debe seguir las mismas reglas de jerarquía, legibilidad y composición; no constituye una identidad visual alternativa.
7. **Movimiento deliberado.** Usar tokens de duración/easing y respetar `prefers-reduced-motion`.
8. **Una identidad visual.** Los tokens y patrones definen una única expresión Noctilux. No introducir temas que reemplacen su lenguaje gráfico ni presets destinados a imitar otros sistemas.

## Accesibilidad como restricción

- HTML semántico y nombres accesibles.
- Foco visible y orden de teclado predecible.
- Estados comunicados sin depender solo del color.
- Mensajes de validación asociados a sus campos.
- Diálogos con nombre, gestión de foco y cierre por teclado cuando corresponda.
- Contraste suficiente en todas las superficies y estados.
- Estados busy/loading y reduced-motion tratados explícitamente.

## Flexibilidad

No agregar un componente o variante para cada excepción visual. Si una composición necesita una expresión distinta, construirla localmente con semántica y tokens existentes. Promover una solución compartida solo cuando exista evidencia de repetición y valor transversal.

Las reglas de lint son ayudas mecánicas y no sustituyen una revisión contextual: una clase local puede ser correcta, y una clase `nx-*` puede estar mal utilizada.

## Compatibilidad con implementaciones existentes

El repositorio contiene actualmente archivos y puntos de entrada denominados themes. Su existencia técnica no define una promesa de múltiples identidades visuales. Deben evaluarse frente a este contrato antes de considerarse parte de la experiencia soportada. La identidad canónica de Noctilux sigue siendo una sola.
