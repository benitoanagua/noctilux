# Noctilux — identidad de producto

## Declaración

Noctilux es una implementación específica de una filosofía propia de diseño visual y experiencia de usuario. No es un motor genérico para producir cualquier UI o UX, ni un contenedor de filosofías intercambiables.

Noctilux tiene:

- **Una UX propia:** un modelo coherente de interacción, navegación, organización de información, comportamiento y respuesta a las acciones.
- **Una UI propia:** una identidad visual reconocible, con reglas consistentes de composición, jerarquía, tipografía, color, geometría, densidad y movimiento.
- **Una forma deliberada de materializar ambas:** convenciones, patrones y adaptadores que preservan esa experiencia en cada tecnología soportada.

La identidad visual y la experiencia no son temas configurables ni perfiles que cada proyecto consumidor pueda sustituir.

## Especialización antes que generalización

Noctilux no intenta cubrir todas las filosofías de diseño, todos los modelos de interacción ni todas las preferencias visuales.

Cuando una necesidad requiere otra filosofía de UX o una identidad de UI diferente, la respuesta no es añadir un modo, tema, preset o conjunto de excepciones a Noctilux. Esa necesidad pertenece a otro proyecto, con su propio propósito y sus propias decisiones.

La restricción es intencional: menos posibilidades, mejor definidas, implementadas y verificadas.

## Invariantes

1. Una sola filosofía de UX para todos los proyectos que adoptan Noctilux.
2. Una sola identidad de UI; no se ofrecen identidades visuales alternativas.
3. Los patrones, recipes y composiciones deben expresar la misma filosofía, no abrir caminos paralelos.
4. Los adaptadores pueden variar en implementación para respetar las convenciones de su framework, pero no pueden alterar la UX ni la identidad visual.
5. La accesibilidad, la adaptación al dispositivo y las necesidades contextuales deben resolverse dentro de la identidad común, no mediante una segunda filosofía o un tema ajeno.
6. Las extensiones específicas de una tecnología no deben convertirse en una vía para reemplazar la identidad del producto.
7. Una capacidad nueva solo se incorpora si fortalece la filosofía existente y demuestra una necesidad real.

## Qué significa para la arquitectura

La portabilidad del Experience Artifact no convierte a Noctilux en un sistema visual neutral. El artefacto permite describir y transportar una experiencia; Noctilux aporta las reglas propias con las que esa experiencia se interpreta, compone y materializa.

La relación es:

```text
Filosofía UX + Identidad UI de Noctilux
                  ↓
          Experience Artifact
                  ↓
          Noctilux Core
                  ↓
       Adaptadores tecnológicos
       ↙         ↓          ↘
    Rails      Django     Phoenix ...
```

El artefacto no debe convertirse en un mecanismo para seleccionar otra filosofía visual o de interacción. Los adaptadores son traducciones idiomáticas de una misma experiencia, no productos con identidades independientes.

## Límites de personalización

Se permiten decisiones locales necesarias para el contenido, el dominio y el contexto de una aplicación, siempre que no contradigan la filosofía de Noctilux.

No se permiten como objetivo de producto:

- Temas que sustituyan la identidad visual.
- Modos de UX alternativos.
- Catálogos de estilos o filosofías intercambiables.
- Configuración ilimitada para imitar otros sistemas.
- Excepciones por framework que produzcan experiencias diferentes.

La adaptación responsive, el contraste, el movimiento reducido y otras necesidades de accesibilidad son obligaciones de la misma UI, no identidades alternativas.

## Alcance de la decisión

Esta declaración fija la dirección del producto. No afirma que todos los detalles de la filosofía UX y del lenguaje visual ya estén especificados o implementados. Esos contratos deben hacerse explícitos antes de ampliar el modelo o multiplicar las abstracciones.

El ejemplo de una experiencia centrada en máquinas de estados es una posible filosofía distinta; no se adopta aquí como definición de Noctilux. La filosofía concreta de Noctilux debe describirse desde sus decisiones reales, no inferirse de ejemplos.
