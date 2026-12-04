import 'dart:convert';
import 'dart:io';

import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:noctilux_tokens/noctilux_experience.dart';

final conformance = jsonDecode(
  File('../../../../tests/conformance/experience-renderer.json').readAsStringSync(),
) as Map<String, dynamic>;
Map<String, dynamic> fixture() => Map<String, dynamic>.from(conformance['artifact'] as Map);
Map<String, List<ExperienceRecord>> collections() => (conformance['collections'] as Map<String, dynamic>).map(
  (key, value) => MapEntry(key, (value as List).map((item) => Map<String, dynamic>.from(item as Map)).toList()),
);

void main() {
  testWidgets('matches shared renderer contract and renders native Flutter widgets', (tester) async {
    ExperienceActionEvent? received;
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: NoctiluxExperience(
      artifact: fixture(),
      flowId: 'catalog-flow',
      currentStateId: 'browsing',
      collections: collections(),
      onAction: (event) => received = event,
    ))));
    for (final value in conformance['expectations']['visible_text'] as List) {
      expect(find.text(value as String), findsOneWidget);
    }
    await tester.tap(find.text('View item'));
    expect(received?.actionId, conformance['expectations']['action_id']);
    expect(received?.transition['next_state_id'], conformance['expectations']['next_state_id']);
    expect(received?.item?['item-name'], 'Desk lamp <script>alert(1)</script>');
  });

  testWidgets('reports invalid artifacts without inventing UI', (tester) async {
    final result = translateExperienceToFlutter(artifact: {}, flowId: 'missing', currentStateId: 'missing');
    expect(result.valid, isFalse);
    expect(result.errors, contains('EXPERIENCE_ARTIFACT_INVALID'));
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: NoctiluxExperience(
      artifact: {}, flowId: 'missing', currentStateId: 'missing',
    ))));
    expect(find.text('EXPERIENCE_ARTIFACT_INVALID'), findsOneWidget);
  });

  test('reports unresolved presentation references', () {
    final invalid = fixture();
    (invalid['surfaces'] as List).first['states'] = [];
    final result = translateExperienceToFlutter(artifact: invalid, flowId: 'catalog-flow', currentStateId: 'browsing');
    expect(result.valid, isTrue);
    expect(result.diagnostics.any((d) => d.code == 'UNKNOWN_PRESENTATION_STATE'), isTrue);
  });
}
