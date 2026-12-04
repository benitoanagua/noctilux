#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { validateProjectConventions } from "../src/experience/index.js";

const root = process.cwd();
const schema = JSON.parse(fs.readFileSync(path.join(root, "src/contracts/project-conventions.schema.json"), "utf8"));
const source = fs.readFileSync(path.resolve(root, "../../examples/project/noctilux.conventions.json"), "utf8");
const conventions = JSON.parse(source);

assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
assert.equal(schema.$id, "urn:noctilux:project-conventions:1.0.0");
const result = validateProjectConventions(conventions, schema);
assert.ok(result.valid, result.errors.map((error) => `${error.path || "/"}: ${error.message}`).join("\n"));

console.log("✔ Project conventions valid (schema v1.0.0)");
