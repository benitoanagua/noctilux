<?php

declare(strict_types=1);

namespace Noctilux\Laravel\Tests;

use Noctilux\Laravel\AssetTags;
use PHPUnit\Framework\TestCase;

final class AssetTagsTest extends TestCase
{
    private function conformance(): array
    {
        return json_decode(
            file_get_contents(dirname(__DIR__, 3) . '/tests/conformance/adapter-contract.json'),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    }

    public function test_shared_asset_conformance_contract(): void
    {
        $contract = $this->conformance()['assets'];
        $html = AssetTags::base('/' . $contract['css'], '/' . $contract['javascript'], $contract['javascript_deferred']);
        self::assertStringContainsString('href="/' . $contract['css'] . '"', $html);
        self::assertStringContainsString('src="/' . $contract['javascript'] . '"', $html);
        self::assertStringContainsString(' defer', $html);

        $recipes = AssetTags::recipes('/' . $contract['recipes']);
        self::assertStringContainsString('href="/' . $contract['recipes'] . '"', $recipes);
        self::assertTrue($contract['recipes_opt_in']);
    }

    public function test_base_assets_include_stylesheet_and_deferred_runtime(): void
    {
        $html = AssetTags::base('/vendor/noctilux/noctilux.css', '/vendor/noctilux/noctilux.iife.js');
        self::assertStringContainsString('<link rel="stylesheet" href="/vendor/noctilux/noctilux.css">', $html);
        self::assertStringContainsString('<script src="/vendor/noctilux/noctilux.iife.js" defer></script>', $html);
    }

    public function test_runtime_can_be_omitted(): void
    {
        $html = AssetTags::base('/noctilux.css', '/noctilux.js', false);
        self::assertSame('<link rel="stylesheet" href="/noctilux.css">', $html);
        self::assertStringNotContainsString('<script', $html);
    }

    public function test_asset_urls_are_escaped(): void
    {
        $html = AssetTags::base('/assets/noctilux.css?theme="dark"', '/runtime.js');
        self::assertStringContainsString('theme=&quot;dark&quot;', $html);
    }

    public function test_recipe_stylesheet_is_separate(): void
    {
        self::assertSame(
            '<link rel="stylesheet" href="/vendor/noctilux/patterns/ui-recipes.css">',
            AssetTags::recipes('/vendor/noctilux/patterns/ui-recipes.css')
        );
    }
}
