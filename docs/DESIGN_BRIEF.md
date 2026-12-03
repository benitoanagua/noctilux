# Noctilux — contrato visual y de interacción

Este documento define restricciones compartidas para mantener coherencia entre interfaces compuestas libremente. No es una especificación de pantallas ni una lista de componentes obligatorios.

## Principios visuales

1. **Tokens antes que valores arbitrarios.** Usar variables `--nx-*` para color, espaciado, tipografía, geometría y movimiento cuando exista un token adecuado. Las excepciones locales deben ser intencionales.
2. **Clases semánticas.** En superficies que adopten el contrato completo, preferir clases semánticas `nx-*` frente a utilidades dispersas. No imponer esta regla a código de dominio o integraciones que no hayan adoptado el contrato.
3. **Estilos dinámicos acotados.** Permitir variables CSS dinámicas para valores calculados (por ejemplo, progreso); evitar estilos inline como sustituto de reglas compartidas.
4. **Geometría coherente.** Usar la escala de radios, bordes y elevación existente. Evitar crear escalas paralelas para una sola pantalla.
5. **Jerarquía informativa.** Hacer que la información principal, acciones, metadatos y estados se distingan por jerarquía tipográfica y espacial.
6. **Densidad contextual.** La densidad debe responder a la tarea y al contexto; no imponer una única densidad a todas las interfaces.
7. **Movimiento deliberado.** Usar tokens de duración/easing y respetar `prefers-reduced-motion`.
8. **Temas como variaciones de tokens.** Cambiar de tema no debe requerir duplicar la composición ni reescribir el comportamiento.

## Accesibilidad como restricción

- HTML semántico y nombres accesibles.
- Foco visible y orden de teclado predecible.
- Estados comunicados sin depender solo del color.
- Mensajes de validación asociados a sus campos.
- Diálogos con nombre, gestión de foco y cierre por teclado cuando corresponda.
- Contraste suficiente y revisión en cada tema.
- Estados busy/loading y reduced-motion tratados explícitamente.

## Flexibilidad

No agregar un componente o variante para cada excepción visual. Si una composición necesita una expresión distinta, construirla localmente con semántica y tokens existentes. Promover una solución compartida solo cuando exista evidencia de repetición y valor transversal.

Las reglas de lint son ayudas mecánicas y no sustituyen una revisión contextual: una clase local puede ser correcta, y una clase `nx-*` puede estar mal utilizada.
