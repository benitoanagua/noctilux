# Noctilux — modelo de composición

## Posicionamiento

Noctilux es un **motor de composición de interfaces basado en restricciones** (*constraint-driven UI composition engine*). No es un Design System tradicional ni un catálogo de componentes y variantes.

Noctilux no prescribe qué pantalla construir. Define límites visuales, contratos de comportamiento, soluciones recurrentes y reglas para que personas y agentes construyan la interfaz que el producto necesita.

## Cambio de mentalidad

| Dimensión | Catálogo prescriptivo | Composición con Noctilux |
|---|---|---|
| Unidad de pensamiento | Componente o variante | Tarea, flujo, estado y restricción |
| Pregunta inicial | ¿Qué componente existe? | ¿Qué necesita lograr el usuario? |
| Flexibilidad | Extender el catálogo para cada caso | Componer dentro de límites compartidos |
| Fuente de coherencia | Catálogo y documentación externa | Código, tokens y contratos ejecutables |
| Evolución | Agregar variantes para casos nuevos | Mantener reglas y patrones que demuestran valor |

## Los cinco enfoques que se combinan

### 1. Token-first / theme-first — los límites

Los tokens establecen restricciones visuales compartidas: color, tipografía, espaciado, geometría y movimiento. Una interfaz puede ser específica de una aplicación y aun así respetar esas restricciones. Un caso nuevo no justifica automáticamente un nuevo componente.

### 2. UI Recipes — caminos probados

Una recipe describe una solución de extremo a extremo para una tarea recurrente: estructura sugerida, estados, accesibilidad, comportamiento esperado y puntos de extensión. Es un punto de partida, no una plantilla obligatoria ni un flujo de negocio implementado por Noctilux.

### 3. Compositional + headless — libertad con semántica

Separar la semántica y el comportamiento accesible de la presentación. Las aplicaciones pueden combinar elementos HTML, comportamiento headless y estilos propios usando las restricciones compartidas. Evitar APIs con muchas props booleanas que codifican cada variación imaginable.

### 4. Flow-driven / JTBD — priorizar por trabajo

Priorizar patrones por tareas reales y flujos críticos. No crear abstracciones “por si acaso”. Evaluar una recipe por la reducción de esfuerzo, errores y tiempo de implementación, no por el número de elementos que agrega al repositorio.

### 5. Code-first + reglas para IA — composición asistida

Las reglas deben ser legibles, explícitas y verificables en el código. Los agentes pueden proponer composiciones y cambios, pero deben respetar tokens, accesibilidad, límites de dominio y validaciones. La IA no tiene autoridad para trasladar lógica de negocio ni inventar APIs.

## Arquitectura

- **Tokens y temas:** límites visuales compartidos.
- **Primitivas de comportamiento:** semántica e interacciones pequeñas, sin prescribir una pantalla.
- **Recipes opt-in:** soluciones reutilizables para tareas observadas.
- **Reglas de composición:** contratos para desarrolladores y agentes.
- **Aplicaciones consumidoras:** composición final, datos, permisos, validación, eventos y lógica de negocio.

## Cuándo promover una solución

Una solución permanece en la aplicación mientras sea específica de un solo producto. Considerar convertirla en recipe cuando:
1. Resuelve una tarea reconocible y repetida.
2. Existe evidencia de uso en al menos dos aplicaciones o contextos independientes.
3. Sus estados y requisitos de accesibilidad pueden describirse sin importar lógica de dominio.
4. La abstracción reduce trabajo en lugar de introducir configuración adicional.
5. Hay ejemplo y verificación reproducible.

## Cómo medir éxito

- Tiempo para implementar un flujo completo.
- Consistencia visual sin limitar la expresión del producto.
- Duplicación de comportamiento realmente evitada.
- Cobertura de estados vacíos, carga, error y éxito.
- Accesibilidad y comportamiento de teclado.
- Capacidad de los agentes para producir composiciones válidas.
- Costo de mantenimiento y facilidad de evolución.

No medir éxito por cantidad de componentes, variantes o archivos CSS.
