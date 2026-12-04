<?php

declare(strict_types=1);

namespace Noctilux\Laravel;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Blade;

final class NoctiluxServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__ . '/../config/noctilux.php', 'noctilux');
    }

    public function boot(): void
    {
        $this->publishes([
            __DIR__ . '/../config/noctilux.php' => config_path('noctilux.php'),
        ], 'noctilux-config');

        Blade::directive('noctiluxAssets', function (): string {
            return '<?php echo \\Noctilux\\Laravel\\AssetTags::base('
                . 'asset(config("noctilux.css_path")), '
                . 'asset(config("noctilux.js_path")), '
                . 'config("noctilux.include_js", true)'
                . '); ?>';
        });

        Blade::directive('noctiluxExperience', function (string $expression): string {
            return '<?php echo \\Noctilux\\Laravel\\ExperienceRenderer::toHtml(' . $expression . '); ?>';
        });

        Blade::directive('noctiluxRecipeAssets', function (): string {
            return '<?php echo \\Noctilux\\Laravel\\AssetTags::recipes('
                . 'asset(config("noctilux.recipes_css_path"))'
                . '); ?>';
        });
    }
}
