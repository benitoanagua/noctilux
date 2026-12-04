# Noctilux Laravel

A thin Laravel integration for the Noctilux composition engine. It provides a Laravel service provider and Blade directives for loading the shared CSS/runtime assets and optional UI Recipes.

The adapter does not introduce Laravel components, models, controllers, routes, validation, authorization or business rules. Laravel applications keep ownership of markup composition, workflows, data and domain behavior.

## Requirements

- PHP 8.1+
- Laravel 10, 11 or 12

## Install

From the Noctilux repository, add the package to the Laravel application's `composer.json` using a local path repository, or install it from the package source once published:

```json
{
  "repositories": [
    { "type": "path", "url": "../noctilux/packages/laravel" }
  ],
  "require": {
    "noctilux/laravel": "*"
  }
}
```

Then run:

```sh
composer update noctilux/laravel
php artisan vendor:publish --tag=noctilux-config
```

Laravel package discovery registers the service provider automatically.

## Build and publish the shared assets

Build the framework-agnostic assets from the Noctilux repository:

```sh
cd packages/core
npm install
npm run build
cd ../..
```

Copy the base files into Laravel's public directory:

```sh
mkdir -p /path/to/laravel-app/public/vendor/noctilux
cp packages/core/dist/noctilux.css /path/to/laravel-app/public/vendor/noctilux/
cp packages/core/dist/noctilux.iife.js /path/to/laravel-app/public/vendor/noctilux/
```

Recipes are optional. Copy the recipe stylesheet only on projects that use one:

```sh
mkdir -p /path/to/laravel-app/public/vendor/noctilux/patterns
cp packages/core/dist/patterns/ui-recipes.css /path/to/laravel-app/public/vendor/noctilux/patterns/
```

## Use in a Blade layout

```blade
<!doctype html>
<html lang="en">
<head>
    @noctiluxAssets
</head>
<body class="nx-root">
    @yield('content')
</body>
</html>
```

Recipes remain opt-in:

```blade
<head>
    @noctiluxAssets
    @noctiluxRecipeAssets
</head>
```

The base directive loads the shared stylesheet and deferred IIFE runtime. It never loads UI Recipes.

## Render an Experience Artifact

Use the Blade directive to render the surfaces presented by one flow state:

```blade
@noctiluxExperience(
    $experience,
    'inspect-product',
    $currentStateId,
    $projectConventions,
    ['product-results' => $products],
    ['product-search' => request('q', '')],
    []
)
```

The directive accepts an artifact array or JSON string, a flow ID, the application-owned current state ID, and optional project conventions, collection records, field values and media source URLs. For direct integration use `ExperienceRenderer::render(...)`, which returns `valid`, `html`, `errors` and `diagnostics`.

The renderer materializes only surfaces presented by the selected state and only actions with declared outgoing transitions. Action buttons expose `data-nx-action`, `data-nx-transition` and `data-nx-next-state`; collection-item actions also expose escaped `data-nx-item` JSON. Missing media, invalid collection rows and unsupported overlay semantics are reported as diagnostics.

Laravel applications remain responsible for action execution, state lifecycle, data loading, validation, authorization and persistence. The renderer does not run application behavior or invent fallback transitions.

## Configuration

The published `config/noctilux.php` exposes:

- `css_path`: base stylesheet path relative to `public/`
- `js_path`: runtime path relative to `public/`
- `recipes_css_path`: optional recipe stylesheet path
- `include_js`: set to `false` when the app manages behavior separately

Laravel's `asset()` helper generates URLs, so the application's asset host and URL configuration remain authoritative.

## Boundaries

- Noctilux supplies shared visual constraints, behavior and optional composition recipes.
- Blade templates and application code own final markup composition.
- Laravel applications own routes, models, validation, authorization, persistence, fetching and events.
- Add `nx-root` to the body or a chosen root container to activate the shared baseline.
- Recipes are opt-in and can be adapted or replaced by the consuming application.

## Tests

```sh
composer install
composer test
```
