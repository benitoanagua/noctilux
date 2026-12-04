
const TARGETS = new Set(["react", "flutter", "blazor"]);
function integrationSource(target, flowId, stateId) {
  const flow = JSON.stringify(flowId), state = JSON.stringify(stateId);
  if (target === "react") return `import { ExperienceRenderer } from "@noctilux/react";\n\nexport function GeneratedExperience({ experience, currentStateId = ${state}, collections = {}, fieldValues = {}, mediaSources = {}, onAction, onFieldChange }) {\n  return <ExperienceRenderer artifact={experience} flowId={${flow}} currentStateId={currentStateId} collections={collections} fieldValues={fieldValues} mediaSources={mediaSources} onAction={onAction} onFieldChange={onFieldChange} />;\n}\n`;
  if (target === "flutter") return [
    "import 'package:material_ui/material_ui.dart';",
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
  return [
    "@using System.Text.Json",
    "@using Microsoft.AspNetCore.Components",
    "@using Noctilux.Tokens",
    "",
    "<NoctiluxExperienceRenderer Artifact=\"@Artifact\" FlowId=\"" + flow + "\" CurrentStateId=\"@CurrentStateId\" ProjectConventions=\"@ProjectConventions\" Collections=\"@Collections\" FieldValues=\"@FieldValues\" MediaSources=\"@MediaSources\" OnAction=\"@OnAction\" OnFieldChange=\"@OnFieldChange\" />",
    "",
    "@code {",
    "    [Parameter, EditorRequired] public JsonElement Artifact { get; set; }",
    "    [Parameter] public string CurrentStateId { get; set; } = " + state + ";",
    "    [Parameter] public JsonElement? ProjectConventions { get; set; }",
    "    [Parameter] public IReadOnlyDictionary<string, IReadOnlyList<JsonElement>> Collections { get; set; } = new Dictionary<string, IReadOnlyList<JsonElement>>();",
    "    [Parameter] public IReadOnlyDictionary<string, string> FieldValues { get; set; } = new Dictionary<string, string>();",
    "    [Parameter] public IReadOnlyDictionary<string, string> MediaSources { get; set; } = new Dictionary<string, string>();",
    "    [Parameter] public EventCallback<ExperienceActionEvent> OnAction { get; set; }",
    "    [Parameter] public EventCallback<ExperienceFieldChangeEvent> OnFieldChange { get; set; }",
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
  const filename = { react: "Experience.tsx", flutter: "lib/generated_experience.dart", blazor: "GeneratedExperience.razor" }[target];
  const manifest = { generator: "noctilux-core", generator_version: "0.2.0", target, artifact_id: artifact.id, schema_version: artifact.schema_version, flow_id: flow.id, selected_state_id: state.id, status: "renderer-backed", ownership: { host_application: ["state lifecycle", "action execution", "data loading", "authorization", "domain validation", "persistence"], noctilux: ["canonical experience structure", "visual conventions", "target token generation"] } };
  const readme = `# Noctilux ${artifact.name} — ${target} scaffold\n\nGenerated from Experience Artifact ${artifact.id} (schema v${artifact.schema_version}).\n\n- Flow: ${flow.id}\n- Selected state: ${state.id}\n- Integration entry: ${filename}\n\nThe target-native Experience renderer is included. The host application must still provide state lifecycle, events, data fetching, validation, authorization and persistence before production use.\n`;
  return { valid: true, files: [{ path: "experience.json", content: `${JSON.stringify(artifact, null, 2)}\n` }, { path: filename, content: integrationSource(target, flow.id, state.id) }, { path: "noctilux.codegen.json", content: `${JSON.stringify(manifest, null, 2)}\n` }, { path: "README.md", content: readme }], errors: [], diagnostics: [{ code: "HOST_BEHAVIOR_REQUIRED", severity: "info", message: "Generated integration requires host-owned state lifecycle, events, data, authorization, validation and persistence." }] };
}
