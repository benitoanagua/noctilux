import assert from "node:assert/strict";
import fs from "node:fs";
import {
  ExperienceArtifactParseError,
  getAvailableActions,
  normalizeExperienceArtifact,
  readExperienceArtifact,
  resolveTransition,
  resolveExperienceVisuals,
  resolveSurfaceVisual,
  validateExperienceArtifact,
  validateProjectConventions
} from "../src/experience/index.js";

const schema = JSON.parse(fs.readFileSync("src/contracts/experience.schema.json", "utf8"));
const projectConventionsSchema = JSON.parse(fs.readFileSync("src/contracts/project-conventions.schema.json", "utf8"));
const projectConventionsExample = JSON.parse(fs.readFileSync("../../examples/project/noctilux.conventions.json", "utf8"));
assert.equal(projectConventionsSchema.$id, "urn:noctilux:project-conventions:1.0.0");
assert.equal(validateProjectConventions(projectConventionsExample, projectConventionsSchema).valid, true);
const source = fs.readFileSync("../../examples/experience/product-management.json", "utf8");
const artifact = readExperienceArtifact(source);
const flow = artifact.flows[0];

assert.equal(artifact.id, "product-management");
assert.equal(artifact.schema_version, "0.2.0");
assert.notEqual(artifact, JSON.parse(source), "read returns an independent object");
assert.equal(validateExperienceArtifact(artifact, schema).valid, true);

assert.throws(() => readExperienceArtifact("{invalid"), ExperienceArtifactParseError);
assert.throws(() => readExperienceArtifact([]), ExperienceArtifactParseError);

const missingName = { ...artifact };
delete missingName.name;
const missingResult = validateExperienceArtifact(missingName, schema);
assert.equal(missingResult.valid, false);
assert.ok(missingResult.errors.some((error) => error.code === "REQUIRED_PROPERTY_MISSING" && error.path === "/name"));

const unknownAction = structuredClone(artifact);
unknownAction.flows[0].transitions.find((transition) => transition.id === "open-product-detail").trigger.action_id = "missing-action";
assert.ok(validateExperienceArtifact(unknownAction, schema).errors.some((error) => error.code === "UNKNOWN_ACTION"));

const unknownSignal = structuredClone(artifact);
unknownSignal.flows[0].transitions[0].trigger.signal_id = "undeclared-signal";
assert.ok(validateExperienceArtifact(unknownSignal, schema).errors.some((error) => error.code === "UNKNOWN_SIGNAL"));

const invalidPresentation = structuredClone(artifact);
invalidPresentation.flows[0].states[0].presentation[0].presentation_state_id = "missing-presentation";
assert.ok(validateExperienceArtifact(invalidPresentation, schema).errors.some((error) => error.code === "UNKNOWN_PRESENTATION_STATE"));

const unreachable = structuredClone(artifact);
unreachable.flows[0].states.push({
  id: "orphaned-state",
  presentation: [{ surface_id: "product-detail", presentation_state_id: "detail-ready" }]
});
assert.ok(validateExperienceArtifact(unreachable, schema).errors.some((error) => error.code === "UNREACHABLE_EXPERIENCE_STATE"));

const ambiguous = structuredClone(artifact);
ambiguous.flows[0].transitions.push({
  id: "duplicate-open-transition",
  from_state_id: "browsing",
  trigger: { type: "action", action_id: "open-product" },
  to_state_id: "load-failed"
});
assert.ok(validateExperienceArtifact(ambiguous, schema).errors.some((error) => error.code === "AMBIGUOUS_TRANSITION"));
assert.equal(resolveTransition({
  flow: ambiguous.flows[0],
  currentStateId: "browsing",
  trigger: { type: "action", action_id: "open-product" }
}).status, "ambiguous");

assert.deepEqual(getAvailableActions(flow, "browsing"), ["open-product"]);
assert.deepEqual(getAvailableActions(flow, "load-failed"), ["retry-products"]);
assert.deepEqual(getAvailableActions(flow, "no-products"), []);

assert.deepEqual(resolveTransition({
  flow,
  currentStateId: "browsing",
  trigger: { type: "action", action_id: "open-product" }
}), {
  status: "matched",
  transition_id: "open-product-detail",
  next_state_id: "viewing-product"
});

assert.deepEqual(resolveTransition({
  flow,
  currentStateId: "loading-products",
  trigger: { type: "signal", signal_id: "products-loaded" }
}), {
  status: "matched",
  transition_id: "products-load-success",
  next_state_id: "browsing"
});

assert.equal(resolveTransition({
  flow,
  currentStateId: "browsing",
  trigger: { type: "signal", signal_id: "products-loaded" }
}).status, "unhandled");

assert.equal(resolveTransition({
  flow,
  currentStateId: "missing-state",
  trigger: { type: "action", action_id: "open-product" }
}).status, "invalid_state");

const before = JSON.stringify(artifact);
const normalized = normalizeExperienceArtifact(artifact);
assert.equal(JSON.stringify(artifact), before, "normalization does not mutate its input");
assert.deepEqual(Object.keys(normalized), [...Object.keys(normalized)].sort());
assert.deepEqual(normalized.surfaces.map((surface) => surface.id), artifact.surfaces.map((surface) => surface.id));


const projectConventions = {
  schema_version: "1.0.0",
  visual: { density: "compact", emphasis: "primary", token_refs: ["color.brand"] }
};
assert.equal(validateProjectConventions(projectConventions, projectConventionsSchema).valid, true);
assert.ok(validateProjectConventions({ ...projectConventions, theme: "alternate" }, projectConventionsSchema)
  .errors.some((error) => error.code === "ADDITIONAL_PROPERTY"));

const surfaceOverrides = {
  ...artifact.surfaces[0],
  visual: { emphasis: "subtle", token_refs: ["color.surface"] }
};
const resolvedVisual = resolveSurfaceVisual({ surface: surfaceOverrides, projectConventions });
assert.deepEqual(resolvedVisual, {
  visual: { density: "compact", emphasis: "subtle", token_refs: ["color.surface"] },
  sources: { density: "project", emphasis: "experience", token_refs: "experience" }
});
assert.deepEqual(resolveSurfaceVisual({ surface: { id: "minimal-surface" } }), {
  visual: { density: "comfortable" },
  sources: { density: "noctilux" }
});
assert.deepEqual(resolveExperienceVisuals({ artifact, projectConventions })["product-list"].visual,
  { density: "comfortable", emphasis: "primary", token_refs: ["color.brand"] });
assert.throws(() => resolveSurfaceVisual({
  surface: { id: "invalid-surface", visual: { theme: "other-identity" } }
}), /Unsupported visual convention/);
assert.throws(() => resolveSurfaceVisual({
  surface: { id: "invalid-density", visual: { density: "ultra-compact" } }
}), /density must be/);
assert.throws(() => resolveSurfaceVisual({
  surface: { id: "invalid-tokens", visual: { token_refs: ["color.accent", "color.accent"] } }
}), /token_refs must be/);
assert.throws(() => resolveSurfaceVisual({
  surface: { id: "minimal-surface" }, projectConventions: { schema_version: "2.0.0" }
}), /validated v1.0.0/);
assert.throws(() => resolveSurfaceVisual({ surface: null }), /surface object is required/);
assert.deepEqual(projectConventions.visual.token_refs, ["color.brand"], "resolution does not mutate project conventions");

console.log("✔ Experience API: v0.2 parsing, schema/reference validation, reachability, transition resolution and normalization");
