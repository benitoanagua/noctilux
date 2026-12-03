# Noctilux — modelo de composición

## Posicionamiento

Noctilux es un motor agnóstico para **definir, componer, transformar y materializar experiencias de producto**, incluyendo UI y UX.

Su unidad central es el **Experience Artifact**: una definición independiente de herramientas de diseño, lenguajes y frameworks. Describe la intención de la experiencia, su estructura, interacciones, estados, restricciones visuales y requisitos de accesibilidad.

Noctilux conecta esa definición con distintos destinos. No reemplaza Figma, los frameworks ni la arquitectura de las aplicaciones consumidoras.

Ver [Experience Artifact](EXPERIENCE_ARTIFACT.md) para sus límites y el modelo de traducción.

## Cambio de mentalidad

| Enfoque limitado | Enfoque Noctilux |
|---|---|
| Diseñar una pantalla en una herramienta | Definir la experiencia en un artefacto independiente |
| Implementar directamente para un framework | Traducir el artefacto a un destino |
| Repetir decisiones en diseño y código | Mantener una definición común |
| Configurar cada detalle | Heredar convenciones y defaults sensatos |
| Crear componentes por anticipado | Componer según tareas, flujos y estados reales |

## Capacidades actuales que forman la base

### 1. Restricciones visuales

Tokens y temas establecen límites compartidos de color, tipografía, espaciado, geometría y movimiento. Son recursos que el futuro modelo podrá referenciar sin quedar ligado a una implementación concreta.

### 2. Primitivas de comportamiento

Semántica e interacciones accesibles pequeñas que pueden utilizarse sin imponer una pantalla o arquitectura de producto.

### 3. UI Recipes

Soluciones opt-in para tareas recurrentes. Una recipe puede orientar estructura, estados, accesibilidad y puntos de extensión, pero no se convierte en una plantilla obligatoria ni asume lógica de negocio.

### 4. Reglas de composición

Contratos explícitos y verificables para personas y agentes. Los agentes pueden proponer y transformar composiciones, respetando límites de dominio, accesibilidad y convenciones.

### 5. Adaptadores de framework existentes

Las integraciones actuales permiten consumir los recursos de Noctilux desde frameworks concretos. Permanecen delgadas y delegan al framework anfitrión la generación de URLs, el ciclo de renderizado y sus convenciones.

## Arquitectura objetivo

- **Experience Artifact:** representación canónica de UI y UX.
- **Core:** resolución de convenciones, defaults, validación, composición y coordinación de transformaciones.
- **CLI / Scaffold:** interfaz de consola para crear, inspeccionar, validar y generar artefactos.
- **MCP:** interfaz para que agentes accedan a las capacidades del mismo Core.
- **Translators:** traducción a herramientas de diseño, lenguajes y frameworks.
- **Aplicaciones consumidoras:** datos, permisos, validación de negocio, persistencia, eventos y lógica de dominio.

CLI, MCP y adaptadores no deben mantener reglas paralelas. Todos delegan al Core.

## Principios

El diseño y evolución de estas capas siguen los doce principios de [Noctilux Principles](PRINCIPLES.md): convenciones antes que configuración, DRY, defaults sensatos, explicitud, una forma obvia, bajo acoplamiento, divulgación progresiva, extensibilidad, escape hatches, independencia tecnológica, AI-native sin dependencia de IA y KISS.

## Límites de dominio

Permanecen en la aplicación consumidora: modelos de negocio, datos, fetching, autorización, persistencia, validación comercial, integraciones, eventos y workflows de dominio.

El artefacto puede describir acciones y resultados visibles para el usuario, pero no debe apropiarse de la implementación de esas reglas.

## Evolución del modelo

La representación canónica, su formato de serialización y los contratos de CLI, MCP y traductores deben diseñarse antes de implementarse. No fijar prematuramente un DSL ni asumir que toda capacidad de cualquier destino puede expresarse de forma universal.

Una traducción debe informar conceptos no soportados, supuestos y pérdidas de información. La sincronización de vuelta desde un destino se implementará solo cuando exista un mapeo fiable; no se prometerá reversibilidad universal.
