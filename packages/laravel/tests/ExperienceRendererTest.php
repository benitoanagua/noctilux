<?php

declare(strict_types=1);

namespace Noctilux\Laravel\Tests;

use Noctilux\Laravel\ExperienceRenderer;
use PHPUnit\Framework\TestCase;

final class ExperienceRendererTest extends TestCase
{
    private function artifact(): array
    {
        return json_decode(
            file_get_contents(dirname(__DIR__, 3) . '/examples/experience/product-management.json'),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    }

    private function conventions(): array
    {
        return json_decode(
            file_get_contents(dirname(__DIR__, 3) . '/examples/project/noctilux.conventions.json'),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    }

    private function render(string $state = 'browsing', array $options = []): array
    {
        return ExperienceRenderer::render($this->artifact(), 'inspect-product', $state, [
            'project_conventions' => $this->conventions(),
            ...$options,
        ]);
    }

    public function test_renders_only_surfaces_presented_by_current_state(): void
    {
        $result = $this->render('browsing', ['collections' => ['product-results' => [['product-name' => 'Desk lamp']]]]);
        self::assertTrue($result['valid'], json_encode($result['errors']));
        self::assertStringContainsString('data-nx-experience="product-management"', $result['html']);
        self::assertStringContainsString('data-nx-surface="product-list"', $result['html']);
        self::assertStringNotContainsString('data-nx-surface="product-detail"', $result['html']);
        self::assertStringContainsString('Desk lamp', $result['html']);
    }

    public function test_only_actions_with_declared_outgoing_transitions_are_rendered(): void
    {
        $result = $this->render('browsing', ['collections' => ['product-results' => [['product-name' => 'Desk lamp']]]]);
        self::assertStringContainsString('data-nx-action="open-product"', $result['html']);
        self::assertStringNotContainsString('data-nx-action="retry-products"', $result['html']);
        self::assertStringContainsString('data-nx-next-state="viewing-product"', $result['html']);
        self::assertStringContainsString('data-nx-item=', $result['html']);
    }

    public function test_error_state_exposes_retry_action(): void
    {
        $result = $this->render('load-failed');
        self::assertTrue($result['valid'], json_encode($result['errors']));
        self::assertStringContainsString('data-nx-action="retry-products"', $result['html']);
        self::assertStringNotContainsString('data-nx-action="open-product"', $result['html']);
        self::assertStringContainsString('role="alert"', $result['html']);
    }

    public function test_host_values_are_escaped(): void
    {
        $result = $this->render('browsing', ['field_values' => ['product-search' => '" onfocus="alert(1)']]);
        self::assertStringContainsString('&quot; onfocus=&quot;alert(1)', $result['html']);
        self::assertStringNotContainsString('value="" onfocus=', $result['html']);
    }

    public function test_missing_media_and_invalid_rows_are_diagnosed(): void
    {
        $artifact = $this->artifact();
        $artifact['surfaces'][0]['regions'][1]['elements'][] = [
            'id' => 'product-preview',
            'kind' => 'media',
            'media' => ['purpose' => 'preview', 'alternative_text' => 'Product preview'],
        ];
        $result = ExperienceRenderer::render($artifact, 'inspect-product', 'browsing', [
            'collections' => ['product-results' => [null]],
        ]);
        self::assertTrue($result['valid'], json_encode($result['errors']));
        $codes = array_column($result['diagnostics'], 'code');
        self::assertContains('MEDIA_SOURCE_MISSING', $codes);
        self::assertContains('COLLECTION_ITEM_INVALID', $codes);
    }

    public function test_invalid_state_is_rejected(): void
    {
        $result = $this->render('missing-state');
        self::assertFalse($result['valid']);
        self::assertSame('STATE_NOT_FOUND', $result['errors'][0]['code']);
    }

    public function test_blade_html_helper_accepts_empty_optional_maps(): void
    {
        $html = ExperienceRenderer::toHtml($this->artifact(), 'inspect-product', 'browsing');
        self::assertStringContainsString('data-nx-state="browsing"', (string) $html);
    }

    public function test_unsupported_schema_version_is_rejected(): void
    {
        $artifact = $this->artifact();
        $artifact['schema_version'] = '9.9.9';
        $result = ExperienceRenderer::render($artifact, 'inspect-product', 'browsing');
        self::assertFalse($result['valid']);
        self::assertContains('SCHEMA_VERSION_UNSUPPORTED', array_column($result['errors'], 'code'));
    }
    public function test_shared_conformance_contract(): void
    {
        $contract = json_decode(file_get_contents(dirname(__DIR__, 3) . '/tests/conformance/adapter-contract.json'), true, 512, JSON_THROW_ON_ERROR)['experience'];
        $browsing = $contract['browsing'];
        $result = $this->render($browsing['state_id'], ['collections' => ['product-results' => [['product-name' => 'Desk lamp']]]]);
        self::assertStringContainsString('data-nx-surface="' . $browsing['visible_surface'] . '"', $result['html']);
        self::assertStringNotContainsString('data-nx-surface="' . $browsing['hidden_surface'] . '"', $result['html']);
        self::assertStringContainsString('data-nx-action="' . $browsing['available_action'] . '"', $result['html']);
        self::assertStringNotContainsString('data-nx-action="' . $browsing['unavailable_action'] . '"', $result['html']);
        self::assertStringContainsString('data-nx-next-state="' . $browsing['next_state'] . '"', $result['html']);
        $error = $contract['error'];
        $errorResult = $this->render($error['state_id']);
        self::assertStringContainsString('data-nx-action="' . $error['available_action'] . '"', $errorResult['html']);
        self::assertStringNotContainsString('data-nx-action="' . $error['unavailable_action'] . '"', $errorResult['html']);
        self::assertStringContainsString('role="' . $error['alert_role'] . '"', $errorResult['html']);
        $escaped = $contract['escaped_field'];
        $escapedResult = $this->render('browsing', ['field_values' => [$escaped['field_id'] => $escaped['input']]]);
        self::assertStringContainsString($escaped['escaped_fragment'], $escapedResult['html']);
        self::assertStringNotContainsString($escaped['unsafe_fragment'], $escapedResult['html']);
        $invalid = $contract['invalid_state'];
        $invalidResult = $this->render($invalid['state_id']);
        self::assertFalse($invalidResult['valid']);
        self::assertSame($invalid['error_code'], $invalidResult['errors'][0]['code']);
    }
}
