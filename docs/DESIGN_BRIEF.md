# Noctilux — contrato visual y de interacción

Este documento define restricciones compartidas para mantener una experiencia coherente entre interfaces compuestas libremente. No es una especificación de pantallas ni una lista de componentes obligatorios. Su alcance está subordinado al contrato de identidad de [Noctilux](PRODUCT_IDENTITY.md): existe una sola UX y una sola UI.

## Principios visuales

1. **Identidad única.** Noctilux tiene un único lenguaje visual. No se admiten temas alternativos, presets de marca ni perfiles que sustituyan su identidad.
2. **Tokens como fuente de verdad.** Usar variables `--nx-*` para color, espaciado, tipografía, geometría y movimiento cuando exista un token adecuado. Las excepciones locales deben ser intencionales.
3. **Clases semánticas.** En superficies que adopten el contrato completo, preferir clases semánticas `nx-*` frente a utilidades dispersas. No imponer esta regla a código de dominio o integraciones que no hayan adoptado el contrato.
4. **Estilos dinámicos acotados.** Permitir variables CSS dinámicas para valores calculados (por ejemplo, progreso); evitar estilos inline como sustituto de reglas compartidas.
5. **Geometría coherente.** Usar la escala de radios, bordes y elevación existente. Evitar crear escalas paralelas para una sola pantalla.
6. **Jerarquía informativa.** Hacer que la información principal, acciones, metadatos y estados se distingan por jerarquía tipográfica y espacial.
7. **Densidad deliberada.** La densidad responde a las tareas y al contexto mediante reglas definidas por Noctilux; no es un selector para cambiar de identidad.
8. **Movimiento deliberado.** Usar tokens de duración/easing y respetar `prefers-reduced-motion`.

## Contrato de interacción

- Las interacciones siguen una filosofía única y documentada de Noctilux.
- Los patrones deben ofrecer respuestas previsibles y consistentes.
- Los estados de presentación deben comunicar claramente qué ocurre y qué puede hacer el usuario.
- Los flujos y transiciones deben preservar la intención de la experiencia.
- No introducir un patrón alternativo solo para acomodar una filosofía de interacción incompatible.

Consulta [UX Philosophy](UX_PHILOSOPHY.md) para conocer la base normativa y las políticas de interacción que siguen abiertas. La filosofía no debe inferirse únicamente de los estados y flujos que actualmente admite el Experience Artifact.

## Accesibilidad como restricción

- HTML semántico y nombres accesibles.
- Foco visible y orden de teclado predecible.
- Estados comunicados sin depender solo del color.
- Mensajes de validación asociados a sus campos.
- Diálogos con nombre, gestión de foco y cierre por teclado cuando corresponda.
- Contraste suficiente.
- Estados busy/loading y reduced-motion tratados explícitamente.

## Flexibilidad dentro de la identidad

No agregar un componente o variante para cada excepción visual. Si una composición necesita una expresión distinta, construirla localmente con semántica y tokens existentes. Promover una solución compartida solo cuando exista evidencia de repetición y valor transversal.

La adaptación a una plataforma o contexto no autoriza a reemplazar el lenguaje visual o la filosofía de interacción. Las reglas de lint son ayudas mecánicas y no sustituyen una revisión contextual: una clase local puede ser correcta, y una clase `nx-*` puede estar mal utilizada.
