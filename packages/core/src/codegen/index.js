const TARGETS = new Set(["flutter-desktop", "compose-android", "uno-wasm"]);

function integrationSource(target, flowId, stateId) {
  const flow = JSON.stringify(flowId), state = JSON.stringify(stateId);
  if (target === "flutter-desktop") return [
    "import 'package:flutter/material.dart';",
    "import 'package:noctilux_tokens/noctilux_experience.dart';",
    "",
    "class GeneratedExperience extends StatelessWidget {",
    "  const GeneratedExperience({super.key, required this.artifact, this.currentStateId = " + state + ", this.collections = const {}, this.fieldValues = const {}, this.mediaSources = const {}, this.onAction, this.onFieldChange});",
    "  static const flowId = " + flow + ";",
    "  final Object artifact;",
    "  final String currentStateId;",
    "  final Map<String, List<ExperienceRecord>> collections;",
    "  final Map<String, String> fieldValues;",
    "  final Map<String, String> mediaSources;",
    "  final ExperienceActionCallback? onAction;",
    "  final ExperienceFieldCallback? onFieldChange;",
    "  @override Widget build(BuildContext context) => NoctiluxExperience(artifact: artifact, flowId: flowId, currentStateId: currentStateId, collections: collections, fieldValues: fieldValues, mediaSources: mediaSources, onAction: onAction, onFieldChange: onFieldChange);",
    "}"
  ].join("\n") + "\n";
  if (target === "compose-android") return [
    "import androidx.compose.runtime.Composable",
    "import noctilux.tokens.NoctiluxExperience",
    "import noctilux.tokens.ExperienceActionEvent",
    "",
    "@Composable",
    "fun GeneratedExperience(artifactJson: String, currentStateId: String = " + state + ", onAction: ((ExperienceActionEvent) -> Unit)? = null) {",
    "    NoctiluxExperience(artifactJson = artifactJson, flowId = " + flow + ", currentStateId = currentStateId, onAction = onAction)",
    "}"
  ].join("\n") + "\n";
  return [
    "using System.Text.Json;",
    "using Microsoft.UI.Xaml;",
    "using Noctilux.Tokens;",
    "",
    "public static class GeneratedExperience",
    "{",
    "    public static UIElement Render(JsonElement artifact, string currentStateId = " + state + ", Action<ExperienceActionEvent>? onAction = null)",
    "        => NoctiluxExperienceRenderer.Render(artifact, " + flow + ", currentStateId, onAction: onAction);",
    "}"
  ].join("\n") + "\n";
}

export function generateExperienceScaffold({ artifact, target, flowId, currentStateId } = {}) {
  if (!artifact || typeof artifact !== "object" || Array.isArray(artifact)) return { valid: false, files: [], errors: [{ code: "ARTIFACT_REQUIRED", path: "", message: "A validated Experience Artifact object is required." }], diagnostics: [] };
  if (!TARGETS.has(target)) return { valid: false, files: [], errors: [{ code: "TARGET_UNSUPPORTED", path: "/target", message: `Unsupported target: ${String(target)}.` }], diagnostics: [] };
  const flow = flowId ? artifact.flows?.find((item) => item.id === flowId) : artifact.flows?.[0];
  if (!flow) return { valid: false, files: [], errors: [{ code: "FLOW_NOT_FOUND", path: "/flows", message: flowId ? `Unknown flow: ${flowId}.` : "Artifact has no flow to scaffold." }], diagnostics: [] };
  const state = currentStateId ? flow.states?.find((item) => item.id === currentStateId) : flow.states?.find((item) => item.id === flow.initial_state_id);
  if (!state) return { valid: false, files: [], errors: [{ code: "STATE_NOT_FOUND", path: "/flows", message: currentStateId ? `Unknown state: ${currentStateId}.` : "Flow has no initial state to scaffold." }], diagnostics: [] };
  const filename = {
    "flutter-desktop": "lib/generated_experience.dart",
    "compose-android": "src/main/kotlin/generated/GeneratedExperience.kt",
    "uno-wasm": "GeneratedExperience.cs"
  }[target];
  const manifest = {
    generator: "noctilux-core",
    generator_version: "0.2.0",
    target,
    artifact_id: artifact.id,
    schema_version: artifact.schema_version,
    flow_id: flow.id,
    selected_state_id: state.id,
    status: "renderer-backed",
    ownership: {
      host_application: ["state lifecycle", "action execution", "data loading", "authorization", "domain validation", "persistence"],
      noctilux: ["canonical experience structure", "visual conventions", "target token generation"]
    }
  };
  const readme = `# Noctilux ${artifact.name} — ${target} scaffold\n\nGenerated from Experience Artifact ${artifact.id} (schema v${artifact.schema_version}).\n\n- Flow: ${flow.id}\n- Selected state: ${state.id}\n- Integration entry: ${filename}\n\nThe target-native Experience renderer is included. The host application must still provide state lifecycle, events, data fetching, validation, authorization and persistence before production use.\n`;
  return {
    valid: true,
    files: [
      { path: "experience.json", content: `${JSON.stringify(artifact, null, 2)}\n` },
      { path: filename, content: integrationSource(target, flow.id, state.id) },
      { path: "noctilux.codegen.json", content: `${JSON.stringify(manifest, null, 2)}\n` },
      { path: "README.md", content: readme }
    ],
    errors: [],
    diagnostics: [{ code: "HOST_BEHAVIOR_REQUIRED", severity: "info", message: "Generated integration requires host-owned state lifecycle, events, data, authorization, validation and persistence." }]
  };
}
