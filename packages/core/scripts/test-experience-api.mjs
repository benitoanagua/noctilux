import assert from "node:assert/strict";
import fs from "node:fs";
import {
  ExperienceArtifactParseError,
  normalizeExperienceArtifact,
  readExperienceArtifact,
  validateExperienceArtifact
} from "../src/experience/index.js";

const schema = JSON.parse(fs.readFileSync("src/contracts/experience.schema.json", "utf8"));
const source = fs.readFileSync("../../examples/experience/product-management.json", "utf8");
const artifact = readExperienceArtifact(source);

assert.equal(artifact.id, "product-management");
assert.notEqual(artifact, JSON.parse(source), "read returns an independent object");
assert.equal(validateExperienceArtifact(artifact, schema).valid, true);

assert.throws(() => readExperienceArtifact("{invalid"), ExperienceArtifactParseError);
assert.throws(() => readExperienceArtifact([]), ExperienceArtifactParseError);

const missingName = { ...artifact };
delete missingName.name;
const missingResult = validateExperienceArtifact(missingName, schema);
assert.equal(missingResult.valid, false);
assert.ok(missingResult.errors.some((error) => error.code === "REQUIRED_PROPERTY_MISSING" && error.path === "/name"));

const brokenFlow = structuredClone(artifact);
brokenFlow.flows[0].transitions[0].action_id = "missing-action";
const brokenResult = validateExperienceArtifact(brokenFlow, schema);
assert.ok(brokenResult.errors.some((error) => error.code === "UNKNOWN_ACTION"));

const duplicate = structuredClone(artifact);
duplicate.surfaces[1].regions[0].id = duplicate.surfaces[0].regions[0].id;
assert.ok(validateExperienceArtifact(duplicate, schema).errors.some((error) => error.code === "DUPLICATE_ID"));

const before = JSON.stringify(artifact);
const normalized = normalizeExperienceArtifact(artifact);
assert.equal(JSON.stringify(artifact), before, "normalization does not mutate its input");
assert.deepEqual(Object.keys(normalized), [...Object.keys(normalized)].sort());
assert.deepEqual(normalized.surfaces.map((surface) => surface.id), artifact.surfaces.map((surface) => surface.id));

console.log("✔ Experience API: parsing, schema validation, reference validation and normalization");
