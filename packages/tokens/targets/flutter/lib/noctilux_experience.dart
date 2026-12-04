import 'package:material_ui/material_ui.dart';
import 'noctilux_tokens.dart';

extension _FirstOrNull<E> on Iterable<E> {
  E? get firstOrNull => isEmpty ? null : first;
}

typedef ExperienceRecord = Map<String, dynamic>;
typedef ExperienceActionCallback = void Function(ExperienceActionEvent event);
typedef ExperienceFieldCallback = void Function(String fieldId, String value, [ExperienceRecord? item]);

class ExperienceActionEvent {
  const ExperienceActionEvent({required this.actionId, required this.transition, this.item});
  final String actionId;
  final ExperienceRecord transition;
  final ExperienceRecord? item;
}

class ExperienceDiagnostic {
  const ExperienceDiagnostic(this.code, this.elementId, this.message);
  final String code;
  final String elementId;
  final String message;
}

class ExperienceRenderResult {
  const ExperienceRenderResult({required this.valid, required this.widget, this.errors = const [], this.diagnostics = const []});
  final bool valid;
  final Widget? widget;
  final List<String> errors;
  final List<ExperienceDiagnostic> diagnostics;
}

ExperienceRenderResult translateExperienceToFlutter({
  required Object? artifact,
  required String flowId,
  required String currentStateId,
  ExperienceRecord? projectConventions,
  Map<String, List<ExperienceRecord>> collections = const {},
  Map<String, String> fieldValues = const {},
  Map<String, String> mediaSources = const {},
  ExperienceActionCallback? onAction,
  ExperienceFieldCallback? onFieldChange,
}) {
  final diagnostics = <ExperienceDiagnostic>[];
  if (artifact is! Map || artifact['schema_version'] != '0.2.0' ||
      artifact['surfaces'] is! List || artifact['flows'] is! List) {
    return const ExperienceRenderResult(valid: false, widget: null, errors: ['EXPERIENCE_ARTIFACT_INVALID']);
  }
  if (projectConventions != null && projectConventions['schema_version'] != '1.0.0') {
    return const ExperienceRenderResult(valid: false, widget: null, errors: ['PROJECT_CONVENTIONS_INVALID']);
  }
  final source = Map<String, dynamic>.from(artifact);
  final flows = (source['flows'] as List).whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
  final surfaces = (source['surfaces'] as List).whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
  final flow = flows.where((e) => e['id'] == flowId).firstOrNull;
  if (flow == null) return ExperienceRenderResult(valid: false, widget: null, errors: ['FLOW_NOT_FOUND']);
  final states = (flow['states'] as List? ?? const []).whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
  if (!states.any((e) => e['id'] == currentStateId)) {
    return ExperienceRenderResult(valid: false, widget: null, errors: ['STATE_NOT_FOUND']);
  }
  final state = states.firstWhere((e) => e['id'] == currentStateId);
  final transitions = (flow['transitions'] as List? ?? const []).whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
  final available = transitions.where((t) => t['from_state_id'] == currentStateId && (t['trigger'] as Map?)?['type'] == 'action')
      .map((t) => (t['trigger'] as Map)['action_id'] as String?).whereType<String>().toSet();
  final projectVisual = Map<String, dynamic>.from(projectConventions?['visual'] as Map? ?? const {});
  final renderedSurfaces = <Widget>[];

  for (final presentation in (state['presentation'] as List? ?? const [])) {
    if (presentation is! Map) continue;
    final surfaceId = presentation['surface_id']?.toString() ?? '';
    final surface = surfaces.where((s) => s['id'] == surfaceId).firstOrNull;
    if (surface == null) {
      diagnostics.add(ExperienceDiagnostic('UNKNOWN_PRESENTATION_SURFACE', surfaceId, 'Presentation references an unknown surface.'));
      continue;
    }
    final presentationStateId = presentation['presentation_state_id']?.toString() ?? '';
    final presentationStates = (surface['states'] as List? ?? const []).whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
    final presentationState = presentationStates.where((s) => s['id'] == presentationStateId).firstOrNull;
    if (presentationState == null) {
      diagnostics.add(ExperienceDiagnostic('UNKNOWN_PRESENTATION_STATE', surfaceId, 'Presentation state does not belong to this surface.'));
      continue;
    }
    final visual = <String, dynamic>{'density': 'comfortable', ...projectVisual,
      ...Map<String, dynamic>.from(surface['visual'] as Map? ?? const {})};
    final density = visual['density'];
    final padding = density == 'compact' ? NoctiluxSizingSemantic.spaceSm.toDouble() : density == 'spacious' ? NoctiluxSizingSemantic.spaceXl.toDouble() : NoctiluxSizingSemantic.spaceMd.toDouble();
    final stateKind = presentationState['kind']?.toString() ?? 'custom';
    if (surface['role'] == 'dialog' || surface['role'] == 'overlay') {
      diagnostics.add(ExperienceDiagnostic('SURFACE_INTERACTION_UNSUPPORTED', surfaceId, 'Dialog and overlay roles require host-managed route and focus behavior.'));
    }
    final regions = <Widget>[];
    for (final regionValue in (surface['regions'] as List? ?? const [])) {
      if (regionValue is! Map) continue;
      final region = Map<String, dynamic>.from(regionValue);
      final role = region['role']?.toString() ?? 'content';
      final layout = Map<String, dynamic>.from(region['layout'] as Map? ?? const {});
      if (layout['mode'] == 'overlay') diagnostics.add(ExperienceDiagnostic('LAYOUT_MODE_UNSUPPORTED', region['id']?.toString() ?? '', 'Overlay layout requires host-specific positioning.'));
      if (layout['responsive'] == 'collapse-secondary') diagnostics.add(ExperienceDiagnostic('RESPONSIVE_RULE_UNSUPPORTED', region['id']?.toString() ?? '', 'collapse-secondary requires an explicit secondary-region contract.'));
      final children = <Widget>[];
      for (final element in (region['elements'] as List? ?? const [])) {
        if (element is Map) children.add(_renderElement(
          Map<String, dynamic>.from(element), diagnostics, available, transitions, currentStateId,
          collections, fieldValues, mediaSources, onAction, onFieldChange));
      }
      final mode = layout['mode'];
      Widget content;
      if (mode == 'split') {
        content = Row(crossAxisAlignment: CrossAxisAlignment.start, children: children.map((w) => Expanded(child: w)).toList());
      } else if (mode == 'grid') {
        content = Wrap(spacing: 12, runSpacing: 12, children: children);
      } else {
        content = Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children);
      }
      regions.add(Semantics(container: true, label: role == 'toolbar' ? 'Toolbar' : null, child: Padding(padding: EdgeInsets.only(bottom: padding), child: content)));
    }
    final notice = stateKind != 'ready' && (presentationState['description'] is String)
        ? Padding(padding: EdgeInsets.only(bottom: padding), child: Semantics(liveRegion: true, child: Text(presentationState['description'] as String)))
        : const SizedBox.shrink();
    renderedSurfaces.add(Semantics(
      container: true,
      label: surface['name']?.toString(),
      liveRegion: stateKind == 'loading' || stateKind == 'error',
      child: Card(color: NoctiluxColorComponent.cardSurface, elevation: 0, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NoctiluxSizingSemantic.radius.toDouble()Lg.toDouble())), child: Padding(padding: EdgeInsets.all(padding), child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [notice, ...regions],
      ))),
    ));
  }

  return ExperienceRenderResult(
    valid: true,
    widget: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: renderedSurfaces),
    diagnostics: diagnostics,
  );
}

Widget _renderElement(
  ExperienceRecord element,
  List<ExperienceDiagnostic> diagnostics,
  Set<String> available,
  List<ExperienceRecord> transitions,
  String currentStateId,
  Map<String, List<ExperienceRecord>> collections,
  Map<String, String> fieldValues,
  Map<String, String> mediaSources,
  ExperienceActionCallback? onAction,
  ExperienceFieldCallback? onFieldChange, [
  ExperienceRecord? item,
]) {
  final id = element['id']?.toString() ?? '';
  final kind = element['kind']?.toString() ?? '';
  final label = (element['label'] ?? element['description'] ?? '').toString();
  final itemValue = item != null && item.containsKey(id) ? item[id] : null;
  switch (kind) {
    case 'text':
      return Text(itemValue?.toString() ?? label, style: TextStyle(color: NoctiluxColorSemantic.text, fontFamily: NoctiluxFontSemantic.sans.first));
    case 'group':
      return Column(crossAxisAlignment: CrossAxisAlignment.start, children: (element['children'] as List? ?? const [])
          .whereType<Map>().map((child) => _renderElement(Map<String, dynamic>.from(child), diagnostics, available, transitions, currentStateId, collections, fieldValues, mediaSources, onAction, onFieldChange, item)).toList());
    case 'field':
      final field = Map<String, dynamic>.from(element['field'] as Map? ?? const {});
      final value = (itemValue ?? fieldValues[id] ?? '').toString();
      final purpose = field['purpose'];
      return TextFormField(
        initialValue: value,
        readOnly: onFieldChange == null,
        onChanged: onFieldChange == null ? null : (next) => onFieldChange(id, next, item),
        style: TextStyle(color: NoctiluxColorComponent.inputText, fontFamily: NoctiluxFontSemantic.sans.first),
        decoration: InputDecoration(
          labelText: label,
          hintText: field['placeholder']?.toString(),
          labelStyle: TextStyle(color: NoctiluxColorSemantic.textMuted),
          prefixIcon: purpose == 'search' ? const Icon(Icons.search) : null,
          filled: true,
          fillColor: NoctiluxColorComponent.inputBg,
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(NoctiluxSizingSemantic.radius.toDouble())),
          enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(NoctiluxSizingSemantic.radius.toDouble()), borderSide: BorderSide(color: NoctiluxColorComponent.inputBorder, width: NoctiluxSizingSemantic.borderWidthControl.toDouble())),
          focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(NoctiluxSizingSemantic.radius.toDouble()), borderSide: BorderSide(color: NoctiluxColorComponent.inputFocusRing, width: NoctiluxSizingSemantic.borderWidthControl.toDouble())),
        ),
      );
    case 'action':
      if (!available.contains(id)) return const SizedBox.shrink();
      final matches = transitions.where((t) => t['from_state_id'] == currentStateId &&
          (t['trigger'] as Map?)?['type'] == 'action' && (t['trigger'] as Map?)?['action_id'] == id).toList();
      if (matches.length != 1) {
        diagnostics.add(ExperienceDiagnostic('ACTION_TRANSITION_UNRESOLVED', id, 'Action must resolve to exactly one declared transition.'));
        return const SizedBox.shrink();
      }
      final declaredTransition = matches.single;
      final resolvedTransition = <String, dynamic>{'status': 'matched', 'transition_id': declaredTransition['id'], 'next_state_id': declaredTransition['to_state_id']};
      return FilledButton(
        style: FilledButton.styleFrom(
          backgroundColor: NoctiluxColorComponent.buttonPrimaryBg,
          foregroundColor: NoctiluxColorComponent.buttonPrimaryText,
          padding: EdgeInsets.symmetric(horizontal: NoctiluxSizingSemantic.spaceLg.toDouble(), vertical: NoctiluxSizingSemantic.spaceSm.toDouble()),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NoctiluxSizingSemantic.radius.toDouble())),
        ),
        onPressed: onAction == null ? null : () => onAction(ExperienceActionEvent(actionId: id, transition: resolvedTransition, item: item)),
        child: Text(label, style: TextStyle(fontFamily: NoctiluxFontSemantic.sans.first)),
      );
    case 'collection':
      final values = collections[id] ?? const <ExperienceRecord>[];
      return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: values.map((row) =>
        Card(color: NoctiluxColorComponent.cardSurface, elevation: 0, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NoctiluxSizingSemantic.radius.toDouble())), child: Padding(padding: EdgeInsets.all(NoctiluxSizingSemantic.spaceSm.toDouble()), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch,
          children: (element['item_template'] as List? ?? const []).whereType<Map>().map((child) =>
            _renderElement(Map<String, dynamic>.from(child), diagnostics, available, transitions, currentStateId, collections, fieldValues, mediaSources, onAction, onFieldChange, row)).toList())))).toList());
    case 'media':
      final media = Map<String, dynamic>.from(element['media'] as Map? ?? const {});
      final source = itemValue is String ? itemValue : mediaSources[id];
      final alt = media['alternative_text']?.toString() ?? label;
      if (source == null || source.isEmpty) {
        diagnostics.add(ExperienceDiagnostic('MEDIA_SOURCE_MISSING', id, 'No media source was supplied.'));
        return Semantics(image: true, label: alt, child: Text(alt));
      }
      return Image.network(source, semanticLabel: alt, errorBuilder: (_, __, ___) => Semantics(image: true, label: alt, child: Text(alt)));
    case 'separator':
      return Divider(color: NoctiluxColorSemantic.borderDivider);
    default:
      diagnostics.add(ExperienceDiagnostic('UNSUPPORTED_ELEMENT_KIND', id, 'Unsupported Experience Artifact element kind: $kind.'));
      return const SizedBox.shrink();
  }
}

class NoctiluxExperience extends StatelessWidget {
  const NoctiluxExperience({
    super.key,
    required this.artifact,
    required this.flowId,
    required this.currentStateId,
    this.projectConventions,
    this.collections = const {},
    this.fieldValues = const {},
    this.mediaSources = const {},
    this.onAction,
    this.onFieldChange,
  });
  final Object? artifact;
  final String flowId;
  final String currentStateId;
  final ExperienceRecord? projectConventions;
  final Map<String, List<ExperienceRecord>> collections;
  final Map<String, String> fieldValues;
  final Map<String, String> mediaSources;
  final ExperienceActionCallback? onAction;
  final ExperienceFieldCallback? onFieldChange;

  @override
  Widget build(BuildContext context) {
    final result = translateExperienceToFlutter(artifact: artifact, flowId: flowId, currentStateId: currentStateId,
      projectConventions: projectConventions, collections: collections, fieldValues: fieldValues,
      mediaSources: mediaSources, onAction: onAction, onFieldChange: onFieldChange);
    if (!result.valid) return Semantics(liveRegion: true, child: Text(result.errors.join(', ')));
    return result.widget ?? const SizedBox.shrink();
  }
}
