<?php

declare(strict_types=1);

namespace Noctilux\Laravel;

use Illuminate\Support\HtmlString;
use JsonException;

final class ExperienceRenderer
{
    private const REGION_TAGS = [
        'header' => 'header', 'navigation' => 'nav', 'main' => 'main',
        'aside' => 'aside', 'footer' => 'footer', 'toolbar' => 'div',
        'content' => 'section', 'contextual' => 'aside', 'auxiliary' => 'section',
    ];
    private const VISUAL_KEYS = ['density', 'emphasis', 'token_refs'];

    private static function escape(mixed $value): string
    {
        if (is_array($value) || is_object($value)) {
            $value = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
        return htmlspecialchars((string) ($value ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    private static function object(mixed $value): bool
    {
        return is_array($value) && ($value === [] || !array_is_list($value));
    }

    private static function parse(mixed $source): array
    {
        try {
            $value = is_string($source)
                ? json_decode($source, true, 512, JSON_THROW_ON_ERROR)
                : $source;
        } catch (JsonException $error) {
            throw new \InvalidArgumentException('Experience Artifact must be valid JSON.', 0, $error);
        }
        if (!self::object($value)) {
            throw new \InvalidArgumentException('Experience Artifact root must be an object.');
        }
        return $value;
    }

    private static function validate(array $artifact): array
    {
        $errors = [];
        $add = static function (string $code, string $path, string $message) use (&$errors): void {
            $errors[] = compact('code', 'path', 'message');
        };
        if (($artifact['schema_version'] ?? null) !== '0.2.0') {
            $add('SCHEMA_VERSION_UNSUPPORTED', '/schema_version', 'Expected Experience Artifact schema version 0.2.0.');
        }
        foreach (['id', 'name', 'intent', 'surfaces', 'flows'] as $key) {
            if (!array_key_exists($key, $artifact)) {
                $add('REQUIRED_PROPERTY_MISSING', "/{$key}", "Required property is missing: {$key}.");
            }
        }
        if (!self::object($artifact['intent'] ?? null) || !is_string($artifact['intent']['goal'] ?? null)) {
            $add('INTENT_INVALID', '/intent', 'Intent must be an object with a goal string.');
        }
        if (!is_array($artifact['surfaces'] ?? null) || $artifact['surfaces'] === []) {
            $add('SURFACES_INVALID', '/surfaces', 'At least one surface is required.');
        }
        if (!is_array($artifact['flows'] ?? null)) {
            $add('FLOWS_INVALID', '/flows', 'Flows must be an array.');
        }

        $ids = [];
        $register = static function (mixed $id, string $path) use (&$ids, $add): void {
            if (!is_string($id) || !preg_match('/^[a-z][a-z0-9-]*$/', $id)) {
                $add('INVALID_ID', $path, 'IDs must be kebab-case and start with a lowercase letter.');
            } elseif (isset($ids[$id])) {
                $add('DUPLICATE_ID', $path, "ID is already used elsewhere in this artifact: {$id}.");
            } else {
                $ids[$id] = true;
            }
        };
        $surfaces = [];
        $actions = [];
        $visit = function (mixed $elements, string $surfaceId, string $path) use (&$visit, &$actions, $register, $add): void {
            if (!is_array($elements)) {
                $add('ELEMENTS_INVALID', $path, 'Elements must be an array.');
                return;
            }
            foreach ($elements as $index => $element) {
                $itemPath = "{$path}/{$index}";
                if (!self::object($element)) {
                    $add('ELEMENT_INVALID', $itemPath, 'Element must be an object.');
                    continue;
                }
                $register($element['id'] ?? null, "{$itemPath}/id");
                $kind = $element['kind'] ?? null;
                if (!in_array($kind, ['group', 'text', 'field', 'collection', 'action', 'media', 'separator'], true)) {
                    $add('ELEMENT_KIND_INVALID', "{$itemPath}/kind", 'Unsupported element kind.');
                }
                if ($kind === 'action') {
                    if (is_string($element['id'] ?? null)) {
                        $actions[$element['id']] = $surfaceId;
                    }
                    if (!self::object($element['action'] ?? null) || empty($element['label'])) {
                        $add('ACTION_INVALID', $itemPath, 'Action elements require a label and action definition.');
                    }
                } elseif ($kind === 'field') {
                    $field = $element['field'] ?? null;
                    if (empty($element['label']) || !self::object($field)
                        || !in_array($field['purpose'] ?? null, ['input', 'search', 'filter', 'selection', 'other'], true)) {
                        $add('FIELD_INVALID', $itemPath, 'Field elements require a label and supported field definition.');
                    }
                } elseif ($kind === 'media') {
                    $media = $element['media'] ?? null;
                    if (!self::object($media)
                        || !in_array($media['purpose'] ?? null, ['illustration', 'thumbnail', 'avatar', 'preview', 'other'], true)) {
                        $add('MEDIA_INVALID', $itemPath, 'Media elements require a supported media definition.');
                    }
                }
                if ($kind === 'group') {
                    $visit($element['children'] ?? [], $surfaceId, "{$itemPath}/children");
                } elseif ($kind === 'collection') {
                    $visit($element['item_template'] ?? null, $surfaceId, "{$itemPath}/item_template");
                }
            }
        };

        foreach (($artifact['surfaces'] ?? []) as $index => $surface) {
            $path = "/surfaces/{$index}";
            if (!self::object($surface)) {
                $add('SURFACE_INVALID', $path, 'Surface must be an object.');
                continue;
            }
            $register($surface['id'] ?? null, "{$path}/id");
            $stateIds = [];
            foreach (($surface['states'] ?? []) as $stateIndex => $state) {
                if (!self::object($state)) {
                    $add('PRESENTATION_STATE_INVALID', "{$path}/states/{$stateIndex}", 'Presentation state must be an object.');
                    continue;
                }
                $register($state['id'] ?? null, "{$path}/states/{$stateIndex}/id");
                if (is_string($state['id'] ?? null)) {
                    $stateIds[$state['id']] = true;
                }
            }
            foreach (($surface['regions'] ?? []) as $regionIndex => $region) {
                $regionPath = "{$path}/regions/{$regionIndex}";
                if (!self::object($region)) {
                    $add('REGION_INVALID', $regionPath, 'Region must be an object.');
                    continue;
                }
                $register($region['id'] ?? null, "{$regionPath}/id");
                if (!isset(self::REGION_TAGS[$region['role'] ?? ''])) {
                    $add('REGION_ROLE_INVALID', "{$regionPath}/role", 'Unsupported region role.');
                }
                $visit($region['elements'] ?? [], (string) ($surface['id'] ?? ''), "{$regionPath}/elements");
            }
            if (is_string($surface['id'] ?? null)) {
                $surfaces[$surface['id']] = ['states' => $stateIds, 'surface' => $surface];
            }
        }

        foreach (($artifact['flows'] ?? []) as $flowIndex => $flow) {
            $path = "/flows/{$flowIndex}";
            if (!self::object($flow)) {
                $add('FLOW_INVALID', $path, 'Flow must be an object.');
                continue;
            }
            $register($flow['id'] ?? null, "{$path}/id");
            $states = [];
            $stateSurfaces = [];
            foreach (($flow['states'] ?? []) as $stateIndex => $state) {
                $statePath = "{$path}/states/{$stateIndex}";
                if (!self::object($state)) {
                    $add('EXPERIENCE_STATE_INVALID', $statePath, 'Experience state must be an object.');
                    continue;
                }
                $register($state['id'] ?? null, "{$statePath}/id");
                $stateId = $state['id'] ?? null;
                if (is_string($stateId)) {
                    $states[$stateId] = true;
                }
                $presented = [];
                foreach (($state['presentation'] ?? []) as $presentationIndex => $presentation) {
                    $pPath = "{$statePath}/presentation/{$presentationIndex}";
                    if (!self::object($presentation)) {
                        $add('PRESENTATION_INVALID', $pPath, 'Presentation must be an object.');
                        continue;
                    }
                    $surfaceId = $presentation['surface_id'] ?? null;
                    $target = is_string($surfaceId) ? ($surfaces[$surfaceId] ?? null) : null;
                    if ($target === null) {
                        $add('UNKNOWN_PRESENTATION_SURFACE', "{$pPath}/surface_id", 'Presentation references an unknown surface.');
                    } elseif (!isset($target['states'][$presentation['presentation_state_id'] ?? ''])) {
                        $add('UNKNOWN_PRESENTATION_STATE', "{$pPath}/presentation_state_id", 'Presentation state does not belong to the referenced surface.');
                    }
                    if (is_string($surfaceId)) {
                        $presented[$surfaceId] = true;
                    }
                }
                if (is_string($stateId)) {
                    $stateSurfaces[$stateId] = $presented;
                }
            }
            $initial = $flow['initial_state_id'] ?? null;
            if (!is_string($initial) || !isset($states[$initial])) {
                $add('UNKNOWN_INITIAL_EXPERIENCE_STATE', "{$path}/initial_state_id", 'Initial state is not declared.');
            }
            $adjacency = array_fill_keys(array_keys($states), []);
            $triggers = [];
            foreach (($flow['transitions'] ?? []) as $transitionIndex => $transition) {
                $tPath = "{$path}/transitions/{$transitionIndex}";
                if (!self::object($transition)) {
                    $add('TRANSITION_INVALID', $tPath, 'Transition must be an object.');
                    continue;
                }
                $register($transition['id'] ?? null, "{$tPath}/id");
                $source = $transition['from_state_id'] ?? null;
                $target = $transition['to_state_id'] ?? null;
                if (!is_string($source) || !isset($states[$source])) {
                    $add('UNKNOWN_SOURCE_EXPERIENCE_STATE', "{$tPath}/from_state_id", 'Transition source state is unknown.');
                }
                if (!is_string($target) || !isset($states[$target])) {
                    $add('UNKNOWN_TARGET_EXPERIENCE_STATE', "{$tPath}/to_state_id", 'Transition target state is unknown.');
                }
                if (is_string($source) && isset($states[$source]) && is_string($target) && isset($states[$target])) {
                    $adjacency[$source][] = $target;
                }
                $trigger = $transition['trigger'] ?? null;
                if (!self::object($trigger) || !in_array($trigger['type'] ?? null, ['action', 'signal'], true)) {
                    $add('TRIGGER_INVALID', "{$tPath}/trigger", 'Trigger must be an action or signal.');
                    continue;
                }
                $type = $trigger['type'];
                $reference = $trigger[$type === 'action' ? 'action_id' : 'signal_id'] ?? null;
                $triggerKey = implode('|', [(string) $source, $type, (string) $reference]);
                if (isset($triggers[$triggerKey])) {
                    $add('AMBIGUOUS_TRANSITION', "{$tPath}/trigger", 'Only one transition may exist for a source state and trigger.');
                }
                $triggers[$triggerKey] = true;
                if ($type === 'action') {
                    $actionSurface = is_string($reference) ? ($actions[$reference] ?? null) : null;
                    if ($actionSurface === null) {
                        $add('UNKNOWN_ACTION', "{$tPath}/trigger/action_id", 'Transition references an unknown action.');
                    } elseif (is_string($source) && isset($states[$source]) && !isset($stateSurfaces[$source][$actionSurface])) {
                        $add('ACTION_NOT_PRESENTED_IN_SOURCE_STATE', "{$tPath}/trigger/action_id", 'Action is not presented in the source state.');
                    }
                }
            }
            if (is_string($initial) && isset($states[$initial])) {
                $reachable = [$initial => true];
                $pending = [$initial];
                while ($pending !== []) {
                    $current = array_pop($pending);
                    foreach ($adjacency[$current] as $next) {
                        if (!isset($reachable[$next])) {
                            $reachable[$next] = true;
                            $pending[] = $next;
                        }
                    }
                }
                foreach (array_keys($states) as $stateId) {
                    if (!isset($reachable[$stateId])) {
                        $add('UNREACHABLE_EXPERIENCE_STATE', "{$path}/states", "Experience state is unreachable: {$stateId}.");
                    }
                }
            }
        }
        return $errors;
    }

    private static function visual(array $surface, mixed $conventions): array
    {
        $visual = ['density' => 'comfortable'];
        $layers = [];
        if ($conventions !== null) {
            if (!self::object($conventions) || ($conventions['schema_version'] ?? null) !== '1.0.0') {
                throw new \InvalidArgumentException('Project conventions must be a v1.0.0 object.');
            }
            $layers[] = $conventions['visual'] ?? [];
        }
        $layers[] = $surface['visual'] ?? [];
        foreach ($layers as $layer) {
            if (!self::object($layer) && $layer !== []) {
                throw new \InvalidArgumentException('Visual conventions must be objects.');
            }
            if (array_diff(array_keys($layer), self::VISUAL_KEYS) !== []) {
                throw new \InvalidArgumentException('Visual conventions contain unsupported keys.');
            }
            foreach ($layer as $key => $value) {
                if ($key === 'density' && !in_array($value, ['comfortable', 'compact', 'spacious'], true)) {
                    throw new \InvalidArgumentException('Unsupported visual density.');
                }
                if ($key === 'emphasis' && !in_array($value, ['primary', 'secondary', 'subtle'], true)) {
                    throw new \InvalidArgumentException('Unsupported visual emphasis.');
                }
                if ($key === 'token_refs' && (!is_array($value) || count($value) !== count(array_unique($value)))) {
                    throw new \InvalidArgumentException('token_refs must contain unique strings.');
                }
                $visual[$key] = $value;
            }
        }
        return $visual;
    }

    private static function elements(
        array $elements, array $flow, string $stateId, array $collections,
        array $fieldValues, array $mediaSources, array &$diagnostics, ?array $item = null
    ): string {
        $available = [];
        foreach (($flow['transitions'] ?? []) as $transition) {
            if (($transition['from_state_id'] ?? null) === $stateId
                && ($transition['trigger']['type'] ?? null) === 'action') {
                $available[$transition['trigger']['action_id'] ?? ''] = true;
            }
        }
        $html = '';
        foreach ($elements as $element) {
            $id = (string) $element['id'];
            $kind = $element['kind'];
            $label = $element['label'] ?? $element['description'] ?? '';
            $itemValue = $item[$id] ?? null;
            if ($kind === 'text') {
                $html .= '<span data-nx-element="' . self::escape($id) . '">' . self::escape($itemValue ?? $label) . '</span>';
            } elseif ($kind === 'group') {
                $html .= '<div class="nx-experience-group" data-nx-element="' . self::escape($id) . '">'
                    . self::elements($element['children'] ?? [], $flow, $stateId, $collections, $fieldValues, $mediaSources, $diagnostics, $item) . '</div>';
            } elseif ($kind === 'field') {
                $field = $element['field'];
                $type = ($field['purpose'] ?? null) === 'search' ? 'search' : 'text';
                $required = !empty($field['required']) ? ' required' : '';
                $value = $itemValue ?? ($fieldValues[$id] ?? '');
                $html .= '<label class="nx-experience-field" data-nx-element="' . self::escape($id) . '"><span>'
                    . self::escape($label) . '</span><input type="' . $type . '" name="' . self::escape($id)
                    . '" data-nx-field="' . self::escape($id) . '" value="' . self::escape($value)
                    . '" placeholder="' . self::escape($field['placeholder'] ?? '') . '"' . $required . '></label>';
            } elseif ($kind === 'action') {
                if (!isset($available[$id])) {
                    continue;
                }
                $matches = array_values(array_filter($flow['transitions'] ?? [], static fn (array $transition): bool =>
                    ($transition['from_state_id'] ?? null) === $stateId
                    && ($transition['trigger']['type'] ?? null) === 'action'
                    && ($transition['trigger']['action_id'] ?? null) === $id
                ));
                if (count($matches) !== 1) {
                    $diagnostics[] = ['code' => 'ACTION_TRANSITION_UNRESOLVED', 'element_id' => $id, 'message' => 'Action does not resolve to exactly one outgoing transition.'];
                    continue;
                }
                $transition = $matches[0];
                $itemAttribute = $item === null ? '' : ' data-nx-item="' . self::escape($item) . '"';
                $html .= '<button type="button" class="nx-btn nx-btn-primary" data-nx-action="' . self::escape($id)
                    . '" data-nx-transition="' . self::escape($transition['id']) . '" data-nx-next-state="'
                    . self::escape($transition['to_state_id']) . '"' . $itemAttribute . '>' . self::escape($label) . '</button>';
            } elseif ($kind === 'collection') {
                $rows = $collections[$id] ?? [];
                if (!is_array($rows)) {
                    $diagnostics[] = ['code' => 'COLLECTION_DATA_INVALID', 'element_id' => $id, 'message' => 'Collection data must be an array of records.'];
                    continue;
                }
                $list = '';
                foreach ($rows as $index => $record) {
                    if (!self::object($record)) {
                        $diagnostics[] = ['code' => 'COLLECTION_ITEM_INVALID', 'element_id' => $id, 'message' => "Collection item at index {$index} must be an object."];
                        continue;
                    }
                    $list .= '<li data-nx-collection-item="' . self::escape($id) . '">'
                        . self::elements($element['item_template'] ?? [], $flow, $stateId, $collections, $fieldValues, $mediaSources, $diagnostics, $record) . '</li>';
                }
                $html .= '<ul class="nx-experience-collection" data-nx-collection="' . self::escape($id)
                    . '" aria-label="' . self::escape($label) . '">' . $list . '</ul>';
            } elseif ($kind === 'media') {
                $media = $element['media'] ?? [];
                $source = is_string($itemValue) ? $itemValue : ($mediaSources[$id] ?? '');
                $alt = $media['alternative_text'] ?? $label;
                if ($source === '') {
                    $diagnostics[] = ['code' => 'MEDIA_SOURCE_MISSING', 'element_id' => $id, 'message' => 'No media source was supplied for this media element.'];
                    $html .= '<span role="img" aria-label="' . self::escape($alt) . '" data-nx-element="' . self::escape($id) . '" data-nx-unresolved="media-source">' . self::escape($alt) . '</span>';
                } else {
                    $html .= '<img src="' . self::escape($source) . '" alt="' . self::escape($alt) . '" data-nx-element="' . self::escape($id) . '">';
                }
            } elseif ($kind === 'separator') {
                $html .= '<hr data-nx-element="' . self::escape($id) . '">';
            }
        }
        return $html;
    }

    public static function render(
        mixed $source, string $flowId, string $currentStateId, array $options = []
    ): array {
        $diagnostics = [];
        try {
            $artifact = self::parse($source);
        } catch (\InvalidArgumentException $error) {
            return ['valid' => false, 'html' => '', 'errors' => [[
                'code' => 'EXPERIENCE_ARTIFACT_PARSE_ERROR', 'path' => '', 'message' => $error->getMessage(),
            ]], 'diagnostics' => $diagnostics];
        }
        $errors = self::validate($artifact);
        if ($errors !== []) {
            return ['valid' => false, 'html' => '', 'errors' => $errors, 'diagnostics' => $diagnostics];
        }
        foreach (['collections', 'field_values', 'media_sources'] as $key) {
            if (isset($options[$key]) && !self::object($options[$key])) {
                return ['valid' => false, 'html' => '', 'errors' => [[
                    'code' => 'RENDER_OPTIONS_INVALID', 'path' => "/{$key}", 'message' => "{$key} must be an object.",
                ]], 'diagnostics' => $diagnostics];
            }
        }
        $flow = null;
        foreach ($artifact['flows'] as $candidate) {
            if (($candidate['id'] ?? null) === $flowId) {
                $flow = $candidate;
                break;
            }
        }
        if ($flow === null) {
            return ['valid' => false, 'html' => '', 'errors' => [['code' => 'FLOW_NOT_FOUND', 'path' => '/flows', 'message' => "Unknown flow: {$flowId}."]], 'diagnostics' => $diagnostics];
        }
        $state = null;
        foreach ($flow['states'] as $candidate) {
            if (($candidate['id'] ?? null) === $currentStateId) {
                $state = $candidate;
                break;
            }
        }
        if ($state === null) {
            return ['valid' => false, 'html' => '', 'errors' => [['code' => 'STATE_NOT_FOUND', 'path' => '/flows', 'message' => "Unknown state: {$currentStateId}."]], 'diagnostics' => $diagnostics];
        }
        $surfaces = [];
        foreach ($artifact['surfaces'] as $surface) {
            $surfaces[$surface['id']] = $surface;
        }
        $rendered = '';
        try {
            foreach ($state['presentation'] as $presentation) {
                $surface = $surfaces[$presentation['surface_id']];
                $presentationState = null;
                foreach ($surface['states'] as $candidate) {
                    if ($candidate['id'] === $presentation['presentation_state_id']) {
                        $presentationState = $candidate;
                        break;
                    }
                }
                $visual = self::visual($surface, $options['project_conventions'] ?? null);
                if (in_array($surface['role'], ['dialog', 'overlay'], true)) {
                    $diagnostics[] = ['code' => 'SURFACE_INTERACTION_UNSUPPORTED', 'element_id' => $surface['id'], 'message' => 'Dialog and overlay behavior must be supplied by the host framework.'];
                }
                $regions = '';
                foreach ($surface['regions'] as $region) {
                    $layout = $region['layout'] ?? [];
                    if (($layout['mode'] ?? null) === 'overlay') {
                        $diagnostics[] = ['code' => 'LAYOUT_MODE_UNSUPPORTED', 'element_id' => $region['id'], 'message' => 'Overlay layout requires host-specific positioning behavior.'];
                    }
                    if (($layout['responsive'] ?? null) === 'collapse-secondary') {
                        $diagnostics[] = ['code' => 'RESPONSIVE_RULE_UNSUPPORTED', 'element_id' => $region['id'], 'message' => 'collapse-secondary requires an explicit secondary-region contract.'];
                    }
                    $tag = self::REGION_TAGS[$region['role']];
                    $toolbar = $region['role'] === 'toolbar' ? ' role="toolbar"' : '';
                    $content = self::elements($region['elements'], $flow, $currentStateId,
                        $options['collections'] ?? [], $options['field_values'] ?? [], $options['media_sources'] ?? [], $diagnostics);
                    $regions .= "<{$tag} class=\"nx-experience-region\" data-nx-region=\"" . self::escape($region['id'])
                        . "\" data-nx-region-role=\"" . self::escape($region['role']) . "\" data-nx-layout=\"" . self::escape($layout['mode'] ?? '')
                        . "\" data-nx-responsive=\"" . self::escape($layout['responsive'] ?? '') . "\"{$toolbar}>{$content}</{$tag}>";
                }
                $kind = $presentationState['kind'];
                $notice = '';
                if (!empty($presentationState['description']) && $kind !== 'ready') {
                    $role = $kind === 'error' ? 'alert' : 'status';
                    $notice = '<p class="nx-experience-state-description" role="' . $role . '">' . self::escape($presentationState['description']) . '</p>';
                }
                $density = isset($visual['density']) ? ' data-nx-density="' . self::escape($visual['density']) . '"' : '';
                $emphasis = isset($visual['emphasis']) ? ' data-nx-emphasis="' . self::escape($visual['emphasis']) . '"' : '';
                $tokens = !empty($visual['token_refs']) ? ' data-nx-token-refs="' . self::escape(implode(' ', $visual['token_refs'])) . '"' : '';
                $busy = $kind === 'loading' ? ' aria-busy="true"' : '';
                $rendered .= '<section class="nx-experience-surface" aria-label="' . self::escape($surface['name'])
                    . '" data-nx-surface="' . self::escape($surface['id']) . '" data-nx-surface-role="' . self::escape($surface['role'])
                    . '" data-nx-presentation-state="' . self::escape($presentationState['id']) . '" data-nx-state-kind="' . self::escape($kind)
                    . '"' . $density . $emphasis . $tokens . $busy . '>' . $notice . $regions . '</section>';
            }
        } catch (\InvalidArgumentException $error) {
            return ['valid' => false, 'html' => '', 'errors' => [['code' => 'VISUAL_CONVENTIONS_INVALID', 'path' => '/visual', 'message' => $error->getMessage()]], 'diagnostics' => $diagnostics];
        }
        $html = '<div class="nx-experience" data-nx-experience="' . self::escape($artifact['id'])
            . '" data-nx-flow="' . self::escape($flowId) . '" data-nx-state="' . self::escape($currentStateId) . '">'
            . $rendered . '</div>';
        return ['valid' => true, 'html' => $html, 'errors' => [], 'diagnostics' => $diagnostics];
    }

    public static function toHtml(
        mixed $source, string $flowId, string $currentStateId, mixed $projectConventions = null,
        array $collections = [], array $fieldValues = [], array $mediaSources = []
    ): HtmlString {
        $result = self::render($source, $flowId, $currentStateId, [
            'project_conventions' => $projectConventions,
            'collections' => $collections,
            'field_values' => $fieldValues,
            'media_sources' => $mediaSources,
        ]);
        if (!$result['valid']) {
            $message = implode('; ', array_column($result['errors'], 'message'));
            return new HtmlString('<div class="nx-experience-error" role="alert">' . self::escape($message) . '</div>');
        }
        return new HtmlString($result['html']);
    }
}
