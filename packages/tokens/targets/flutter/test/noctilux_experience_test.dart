import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:noctilux_tokens/noctilux_experience.dart';

Map<String, dynamic> fixture() => {
  'schema_version': '0.2.0',
  'id': 'catalog',
  'surfaces': [{
    'id': 'catalog-surface',
    'name': 'Catalog',
    'role': 'page',
    'regions': [{
      'id': 'main-region',
      'role': 'main',
      'elements': [
        {'id': 'heading', 'kind': 'text', 'label': 'Catalog'},
        {'id': 'search', 'kind': 'field', 'label': 'Search', 'field': {'purpose': 'search'}},
        {'id': 'items', 'kind': 'collection', 'item_template': [
          {'id': 'item-name', 'kind': 'text', 'label': 'Item name'},
          {'id': 'view-item', 'kind': 'action', 'label': 'View item', 'action': {'intent': 'Inspect item', 'outcome': 'navigate'}}
        ]}
      ]
    }],
    'states': [{'id': 'ready', 'kind': 'ready'}],
    'visual': {'density': 'compact'}
  }],
  'flows': [{
    'id': 'catalog-flow',
    'name': 'Catalog flow',
    'goal': 'Inspect an item',
    'initial_state_id': 'browsing',
    'states': [
      {'id': 'browsing', 'presentation': [{'surface_id': 'catalog-surface', 'presentation_state_id': 'ready'}]},
      {'id': 'viewing', 'presentation': [{'surface_id': 'catalog-surface', 'presentation_state_id': 'ready'}]}
    ],
    'signals': [],
    'transitions': [{
      'id': 'open-item',
      'from_state_id': 'browsing',
      'trigger': {'type': 'action', 'action_id': 'view-item'},
      'to_state_id': 'viewing'
    }]
  }]
};

void main() {
  testWidgets('renders native Flutter elements and dispatches declared action transitions', (tester) async {
    ExperienceActionEvent? received;
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: NoctiluxExperience(
      artifact: fixture(),
      flowId: 'catalog-flow',
      currentStateId: 'browsing',
      collections: {'items': [{'item-name': 'Desk lamp'}]},
      fieldValues: {'search': 'desk'},
      onAction: (event) => received = event,
      onFieldChange: (id, value, [item]) {},
    ))));
    expect(find.text('Catalog'), findsOneWidget);
    expect(find.text('Desk lamp'), findsOneWidget);
    expect(find.text('View item'), findsOneWidget);
    expect(find.byType(TextFormField), findsOneWidget);
    await tester.tap(find.text('View item'));
    expect(received?.transition['next_state_id'], 'viewing');
    expect(received?.item?['item-name'], 'Desk lamp');
  });

  testWidgets('reports invalid artifact and does not invent UI', (tester) async {
    final result = translateExperienceToFlutter(artifact: {}, flowId: 'missing', currentStateId: 'missing');
    expect(result.valid, isFalse);
    expect(result.errors, contains('EXPERIENCE_ARTIFACT_INVALID'));
    await tester.pumpWidget(MaterialApp(home: NoctiluxExperience(artifact: {}, flowId: 'missing', currentStateId: 'missing')));
    expect(find.text('EXPERIENCE_ARTIFACT_INVALID'), findsOneWidget);
  });

  test('reports unsupported presentation states rather than silently skipping them', () {
    final invalid = fixture();
    (invalid['surfaces'] as List).first['states'] = [];
    final result = translateExperienceToFlutter(artifact: invalid, flowId: 'catalog-flow', currentStateId: 'browsing');
    expect(result.valid, isTrue);
    expect(result.diagnostics.any((d) => d.code == 'UNKNOWN_PRESENTATION_STATE'), isTrue);
  });
}
