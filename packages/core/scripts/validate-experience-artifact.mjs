#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { readExperienceArtifact, validateExperienceArtifact } from "../src/experience/index.js";

const root = process.cwd();
const schema = JSON.parse(fs.readFileSync(path.join(root, "src/contracts/experience.schema.json"), "utf8"));
const source = fs.readFileSync(path.resolve(root, "../../examples/experience/product-management.json"), "utf8");

assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
assert.equal(schema.$id, "urn:noctilux:experience:0.2.0");

const artifact = readExperienceArtifact(source);
const result = validateExperienceArtifact(artifact, schema);
assert.ok(result.valid, result.errors.map((error) => `${error.path || "/"}: ${error.message}`).join("\n"));

console.log(`✔ Experience Artifact valid: ${artifact.id} (schema v${artifact.schema_version}, ${artifact.surfaces.length} surfaces, ${artifact.flows.length} flows)`);
