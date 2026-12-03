# Noctilux — modelo de composición

## Posicionamiento

Noctilux es una implementación específica de una filosofía propia de diseño visual y experiencia de usuario. No es un motor genérico para producir cualquier UI o UX.

Su unidad central de intercambio es el **Experience Artifact**: una definición portable de una experiencia. Describe la intención, estructura, interacciones, estados, restricciones visuales y requisitos de accesibilidad. La portabilidad del artefacto permite materializar la misma experiencia en distintas tecnologías; no convierte la identidad de Noctilux en configurable o neutral.

Noctilux conecta su filosofía con los destinos de implementación. No reemplaza Figma, los frameworks ni la arquitectura de las aplicaciones consumidoras.

La declaración normativa de identidad está en [Product Identity](PRODUCT_IDENTITY.md).

## Cambio de mentalidad

| Enfoque genérico | Enfoque Noctilux |
|---|---|
| Intentar soportar cualquier filosofía de UI/UX | Profundizar una filosofía propia |
| Ofrecer temas y modos para cada preferencia | Mantener una identidad visual y de interacción |
| Diseñar una pantalla aislada | Definir la experiencia y sus flujos |
| Implementar directamente para un framework | Materializar la misma experiencia mediante adaptadores |
| Repetir decisiones en diseño y código | Mantener una definición común |
| Configurar cada detalle | Heredar convenciones y defaults sensatos |

## Capacidades actuales que forman la base

### 1. Identidad visual

Tokens y reglas de composición establecen una única identidad compartida de color, tipografía, espaciado, geometría y movimiento. Las variaciones necesarias por contexto y accesibilidad deben permanecer dentro de esa identidad.

### 2. Primitivas de comportamiento

Semántica e interacciones accesibles pequeñas que expresan las reglas de interacción Noctilux sin imponer lógica de dominio.

### 3. UI Recipes

Soluciones opt-in para tareas recurrentes. Una recipe puede orientar estructura, estados, accesibilidad y puntos de extensión, pero no se convierte en una filosofía alternativa ni asume lógica de negocio.

### 4. Reglas de composición

Contratos explícitos y verificables para personas y agentes. Los agentes pueden proponer y transformar composiciones, respetando la identidad Noctilux, los límites de dominio, la accesibilidad y las convenciones.

### 5. Adaptadores de framework existentes

Las integraciones actuales permiten consumir los recursos de Noctilux desde frameworks concretos. Permanecen delgadas y delegan al framework anfitrión las convenciones de renderizado, URLs y ciclo de vida. No pueden redefinir la experiencia ni la identidad visual.

## Arquitectura objetivo

- **Filosofía UX e identidad UI:** reglas propias, únicas y normativas de Noctilux.
- **Experience Artifact:** representación portable de la experiencia definida bajo esas reglas.
- **Core:** validación, convenciones, composición y coordinación de transformaciones que preservan la identidad.
- **CLI / Scaffold:** interfaz de consola para crear, inspeccionar, validar y generar artefactos.
- **MCP:** interfaz para que agentes accedan a las capacidades del mismo Core.
- **Adaptadores / Translators:** materialización idiomática de la misma experiencia en herramientas y frameworks.
- **Aplicaciones consumidoras:** datos, permisos, validación de negocio, persistencia, eventos y lógica de dominio.

CLI, MCP y adaptadores no deben mantener reglas paralelas. Todos delegan al Core.

## Principios

El diseño y evolución de estas capas siguen los principios de [Noctilux Principles](PRINCIPLES.md), incluido el principio rector de una sola filosofía de UX y una sola identidad de UI.

## Límites de dominio

Permanecen en la aplicación consumidora: modelos de negocio, datos, fetching, autorización, persistencia, validación comercial, integraciones, eventos y workflows de dominio.

El artefacto puede describir acciones y resultados visibles para el usuario, pero no debe apropiarse de la implementación de esas reglas.

## Evolución del modelo

La representación canónica, su formato de serialización y los contratos de CLI, MCP y adaptadores deben diseñarse antes de implementarse. No fijar prematuramente un DSL ni asumir que toda capacidad de cualquier destino puede expresarse de forma universal.

Una traducción debe informar conceptos no soportados, supuestos y pérdidas de información. La sincronización de vuelta desde un destino se implementará solo cuando exista un mapeo fiable; no se prometerá reversibilidad universal.
