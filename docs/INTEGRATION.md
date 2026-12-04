# Integración de Noctilux

Noctilux mantiene un único Experience Artifact y una identidad visual. Los renderers nativos materializan el mismo contrato en plataformas concretas; la aplicación consumidora conserva la composición de dominio, el ciclo de vida, los datos, los permisos y la ejecución de operaciones.

## Targets nativos oficiales

| Target | Tecnología | Alcance |
|---|---|---|
| Desktop | Flutter / Dart | Windows, macOS y Linux |
| Android | Kotlin + Jetpack Compose | Android nativo |
| WebAssembly | Uno Platform / .NET / C# | Browser WASM |

### Flutter Desktop

Genera los tokens Dart desde packages/core con npm run generate-tokens. Dentro de packages/tokens/targets/flutter ejecuta flutter pub get, flutter analyze y flutter test.

El renderer NoctiluxExperience utiliza widgets Flutter Material y materializa texto, grupos, campos, colecciones, acciones, media y separadores. Flutter está limitado a desktop; no es target Android, iOS o web.

### Jetpack Compose Android

Genera los tokens Kotlin desde packages/core. El módulo packages/tokens/targets/compose contiene el renderer Composable nativo, los tokens y las pruebas de resolución de transiciones. Se compila con Gradle y Android SDK. Compose Multiplatform para desktop o iOS queda fuera del alcance.

### Uno Platform WebAssembly

Genera los tokens .NET desde packages/core. El proyecto packages/tokens/targets/uno usa controles Microsoft.UI.Xaml de Uno Platform y está destinado a ser consumido por una aplicación Uno con target net10.0-browserwasm. No utiliza Blazor, Razor, HTML ni un renderer DOM.

El renderer materializa texto, grupos, campos, colecciones, acciones, media y separadores con controles Uno/WinUI. Las acciones declaradas se devuelven al host; Noctilux no ejecuta lógica de negocio ni cambia el estado.

## Scaffolding CLI

```sh
noctilux generate experience.json --target flutter-desktop --output generated/flutter
noctilux generate experience.json --target compose-android --output generated/android
noctilux generate experience.json --target uno-wasm --output generated/uno
```

Los scaffolds incluyen el artefacto canónico, un entrypoint nativo, un manifiesto y responsabilidades del host. La aplicación debe validar el artefacto con el JSON Schema canónico antes de renderizar.

## Compatibilidad web heredada

Los assets CSS, HTML, Tailwind y el paquete React se conservan temporalmente por compatibilidad y transición. No son targets runtime de primera clase y no deben recibir nuevas integraciones. Su retirada requiere inventariar exports, consumidores y requisitos de migración.

Phoenix LiveView, Django, Laravel, Rails y Blazor independiente están fuera de alcance.
