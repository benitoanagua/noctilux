import assert from "node:assert/strict";
import fs from "node:fs";
import {
  translateDesignToExperience
} from "../src/design/index.js";
import { generateExperienceScaffold } from "../src/codegen/index.js";
import { validateExperienceArtifact } from "../src/experience/index.js";

const designSchema = JSON.parse(fs.readFileSync("src/contracts/design-source.schema.json", "utf8"));
const experienceSchema = JSON.parse(fs.readFileSync("src/contracts/experience.schema.json", "utf8"));
const source = JSON.parse(fs.readFileSync("../../examples/design/product-management.json", "utf8"));
const before = JSON.stringify(source);

const translated = translateDesignToExperience(source, { designSchema, experienceSchema });
assert.equal(translated.valid, true, JSON.stringify(translated.errors));
assert.deepEqual(translated.errors, []);
assert.equal(translated.artifact.schema_version, "0.2.0");
assert.equal(translated.artifact.id, "product-management-design");
assert.equal(translated.artifact.surfaces[0].regions[0].elements[1].kind, "field");
assert.equal(translated.artifact.surfaces[0].regions[0].elements[1].field.purpose, "search");
assert.equal(translated.artifact.surfaces[0].regions[1].elements[0].kind, "collection");
assert.equal(translated.artifact.surfaces[0].regions[1].elements[0].item_template[0].children[1].kind, "action");
assert.equal(translated.artifact.flows[0].states[0].presentation[0].surface_id, "product-list");
assert.equal(validateExperienceArtifact(translated.artifact, experienceSchema).valid, true);
assert.equal(JSON.stringify(source), before, "translation must not mutate the design source");

const invalidSource = { ...source, unexpected: true };
const invalid = translateDesignToExperience(invalidSource, { designSchema, experienceSchema });
assert.equal(invalid.valid, false);
assert.ok(invalid.errors.some((error) => error.code === "ADDITIONAL_PROPERTY"));

const unsupportedSource = structuredClone(source);
unsupportedSource.screens[0].regions[0].elements.push({ id: "brand-new-widget", type: "canvas" });
const unsupported = translateDesignToExperience(unsupportedSource, {
  designSchema: { type: "object" },
  experienceSchema
});
assert.equal(unsupported.valid, false);
assert.ok(unsupported.diagnostics.some((item) => item.code === "DESIGN_ELEMENT_UNSUPPORTED"));
assert.equal(unsupported.artifact, null);

const parseError = translateDesignToExperience("{invalid", { designSchema, experienceSchema });
assert.equal(parseError.valid, false);
assert.equal(parseError.errors[0].code, "DESIGN_SOURCE_PARSE_ERROR");

for (const target of ["flutter-desktop", "compose-android", "uno-wasm"]) {
  const result = generateExperienceScaffold({
    artifact: translated.artifact,
    target,
    flowId: "inspect-product"
  });
  assert.equal(result.valid, true, target);
  assert.deepEqual(result.errors, []);
  assert.equal(result.files.length, 4);
  assert.ok(result.files.some((file) => file.path === "experience.json"));
  assert.ok(result.files.some((file) => file.path === "noctilux.codegen.json"));
  assert.ok(result.files.some((file) => file.content.includes("state lifecycle")));
  assert.ok(result.diagnostics.some((item) => item.code === "HOST_BEHAVIOR_REQUIRED"));
  if (target === "flutter-desktop") assert.ok(result.files.some((file) => file.content.includes("NoctiluxExperience")));
  if (target === "compose-android") assert.ok(result.files.some((file) => file.content.includes("NoctiluxExperience")));
  if (target === "uno-wasm") assert.ok(result.files.some((file) => file.content.includes("NoctiluxExperienceRenderer")));
}

assert.equal(generateExperienceScaffold({ artifact: translated.artifact, target: "react" }).errors[0].code, "TARGET_UNSUPPORTED");
assert.equal(generateExperienceScaffold({ artifact: translated.artifact, target: "blazor" }).errors[0].code, "TARGET_UNSUPPORTED");
assert.equal(generateExperienceScaffold({ artifact: translated.artifact, target: "unknown" }).errors[0].code, "TARGET_UNSUPPORTED");
assert.equal(generateExperienceScaffold({ artifact: translated.artifact, target: "flutter-desktop", flowId: "missing" }).errors[0].code, "FLOW_NOT_FOUND");
assert.equal(generateExperienceScaffold({ artifact: translated.artifact, target: "flutter-desktop", flowId: "inspect-product", currentStateId: "missing" }).errors[0].code, "STATE_NOT_FOUND");

