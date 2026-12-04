const TARGETS = new Set(["react", "django", "laravel", "rails", "phoenix"]);

function integrationSource(target, flowId, stateId) {
  const flow = JSON.stringify(flowId);
  const state = JSON.stringify(stateId);
  const templates = {
    react: `import { ExperienceRenderer } from "@noctilux/react";\n\nexport function GeneratedExperience({ experience, currentStateId = ${state}, collections = {}, fieldValues = {}, mediaSources = {}, onAction, onFieldChange }) {\n  return <ExperienceRenderer artifact={experience} flowId={${flow}} currentStateId={currentStateId} collections={collections} fieldValues={fieldValues} mediaSources={mediaSources} onAction={onAction} onFieldChange={onFieldChange} />;\n}\n`,
    django: `# views.py: pass these values in the template context.\nexperience_context = {\n    "experience": experience,\n    "flow_id": ${flow},\n    "current_state_id": ${state},\n    "project_conventions": project_conventions,\n    "collections": collections,\n    "field_values": field_values,\n    "media_sources": media_sources,\n}\n\n# template.html\n{% load noctilux %}\n{% noctilux_experience experience flow_id current_state_id project_conventions collections field_values media_sources %}\n`,
    laravel: `{{-- Pass the host-owned values from your controller. --}}\n@noctiluxExperience($experience, ${flow}, ${state}, $projectConventions, $collections, $fieldValues, $mediaSources)\n`,
    rails: `<%= noctilux_experience(\n  @experience,\n  flow_id: ${flow},\n  current_state_id: ${state},\n  project_conventions: @project_conventions,\n  collections: @collections,\n  field_values: @field_values,\n  media_sources: @media_sources\n) %>\n`,
    phoenix: `Noctilux.Experience.to_html(@experience, ${flow}, @current_state_id,\n  project_conventions: @project_conventions,\n  collections: @collections,\n  field_values: @field_values,\n  media_sources: @media_sources\n)\n`
  };
  return templates[target];
}

/**
 * Generate integration scaffolding, not application business logic.
 * Each output keeps the host framework responsible for state, data and actions.
 */
export function generateExperienceScaffold({ artifact, target, flowId, currentStateId } = {}) {
  if (!artifact || typeof artifact !== "object" || Array.isArray(artifact)) {
    return { valid: false, files: [], errors: [{ code: "ARTIFACT_REQUIRED", path: "", message: "A validated Experience Artifact object is required." }], diagnostics: [] };
  }
  if (!TARGETS.has(target)) {
    return { valid: false, files: [], errors: [{ code: "TARGET_UNSUPPORTED", path: "/target", message: `Unsupported target: ${String(target)}.` }], diagnostics: [] };
  }
  const flow = flowId
    ? artifact.flows?.find((item) => item.id === flowId)
    : artifact.flows?.[0];
  if (!flow) return { valid: false, files: [], errors: [{ code: "FLOW_NOT_FOUND", path: "/flows", message: flowId ? `Unknown flow: ${flowId}.` : "Artifact has no flow to scaffold." }], diagnostics: [] };
  const state = currentStateId
    ? flow.states?.find((item) => item.id === currentStateId)
    : flow.states?.find((item) => item.id === flow.initial_state_id);
  if (!state) return { valid: false, files: [], errors: [{ code: "STATE_NOT_FOUND", path: "/flows", message: currentStateId ? `Unknown state: ${currentStateId}.` : "Flow has no initial state to scaffold." }], diagnostics: [] };
  const prettyArtifact = `${JSON.stringify(artifact, null, 2)}\n`;
  const source = integrationSource(target, flow.id, state.id);
  const filename = { react: "Experience.tsx", django: "integration.md", laravel: "experience.blade.php", rails: "experience.html.erb", phoenix: "experience.ex" }[target];
  const manifest = {
    generator: "noctilux-core",
    generator_version: "0.1.0",
    target,
    artifact_id: artifact.id,
    schema_version: artifact.schema_version,
    flow_id: flow.id,
    initial_state_id: state.id,
    ownership: {
      host_application: ["state lifecycle", "action execution", "data loading", "authorization", "domain validation", "persistence"],
      noctilux: ["canonical experience structure", "visual conventions", "presentation materialization"]
    }
  };
  const readme = `# Noctilux ${artifact.name} — ${target} scaffold\n\nGenerated from Experience Artifact ${artifact.id} (schema v${artifact.schema_version}).\n\n- Flow: ${flow.id}\n- Initial state: ${state.id}\n- Integration entry: ${filename}\n\nThis is integration scaffolding, not a generated application. Implement host-owned state transitions, event handlers, data fetching, validation, authorization and persistence before enabling production interactions. Unsupported artifact semantics must remain visible as diagnostics; do not invent fallback behavior.\n`;
  return {
    valid: true,
    files: [
      { path: "experience.json", content: prettyArtifact },
      { path: filename, content: source },
      { path: "noctilux.codegen.json", content: `${JSON.stringify(manifest, null, 2)}\n` },
      { path: "README.md", content: readme }
    ],
    errors: [],
    diagnostics: [{
      code: "HOST_BEHAVIOR_REQUIRED",
      severity: "info",
      message: "Generated scaffolding requires host-owned state, event, data, authorization and persistence behavior."
    }]
  };
}
