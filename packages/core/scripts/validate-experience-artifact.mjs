#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const schema = JSON.parse(fs.readFileSync(path.join(root, "src/contracts/experience.schema.json"), "utf8"));
const artifact = JSON.parse(fs.readFileSync(path.resolve(root, "../../examples/experience/product-management.json"), "utf8"));

assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
assert.equal(schema.$id, "urn:noctilux:experience:0.1.0");
assert.equal(schema.type, "object");
for (const key of ["schema_version", "id", "name", "intent", "surfaces", "flows"]) {
  assert.ok(schema.required.includes(key), `schema omits required property: ${key}`);
  assert.ok(Object.hasOwn(schema.properties, key), `schema does not declare: ${key}`);
}
assert.equal(artifact.schema_version, "0.1.0");
assert.match(artifact.id, /^[a-z][a-z0-9-]*$/);
assert.ok(artifact.intent.goal.length > 0 && artifact.surfaces.length > 0);

const ids = new Set();
const actions = new Map();
const addId = (id, kind) => {
  assert.match(id, /^[a-z][a-z0-9-]*$/, `invalid ${kind} ID: ${id}`);
  assert.ok(!ids.has(id), `duplicate ID: ${id}`);
  ids.add(id);
};
const visitElements = (elements, surfaceId) => {
  for (const element of elements) {
    addId(element.id, `element in ${surfaceId}`);
    if (element.kind === "action") {
      assert.ok(element.label && element.action?.intent && element.action?.outcome, `incomplete action: ${element.id}`);
      actions.set(element.id, { surfaceId, action: element.action });
    }
    if (element.kind === "field") assert.ok(element.label && element.field?.purpose, `incomplete field: ${element.id}`);
    if (element.kind === "media") assert.ok(element.media?.purpose, `media missing purpose: ${element.id}`);
    if (element.kind === "collection") assert.ok(Array.isArray(element.item_template), `collection missing item_template: ${element.id}`);
    if (element.children) visitElements(element.children, surfaceId);
    if (element.item_template) visitElements(element.item_template, surfaceId);
  }
};

const surfaces = new Map();
for (const surface of artifact.surfaces) {
  addId(surface.id, "surface");
  assert.ok(surface.name && ["page", "workspace", "dialog", "panel", "overlay"].includes(surface.role));
  assert.ok(surface.regions.length && surface.states.length, `surface missing regions or states: ${surface.id}`);
  const stateIds = new Set();
  for (const state of surface.states) { addId(state.id, "state"); stateIds.add(state.id); }
  for (const region of surface.regions) {
    addId(region.id, "region");
    assert.ok(["header", "navigation", "main", "aside", "footer", "toolbar", "content", "contextual", "auxiliary"].includes(region.role));
    visitElements(region.elements, surface.id);
  }
  surfaces.set(surface.id, stateIds);
}
for (const [actionId, entry] of actions) {
  if (entry.action.target_surface_id) assert.ok(surfaces.has(entry.action.target_surface_id), `action ${actionId} targets unknown surface`);
}
for (const flow of artifact.flows) {
  addId(flow.id, "flow");
  assert.ok(surfaces.has(flow.initial_surface_id), `flow ${flow.id} has unknown initial surface`);
  for (const transition of flow.transitions) {
    addId(transition.id, "transition");
    assert.ok(surfaces.has(transition.from_surface_id), `transition ${transition.id} has unknown source`);
    assert.ok(actions.has(transition.action_id), `transition ${transition.id} references unknown action`);
    assert.equal(actions.get(transition.action_id).surfaceId, transition.from_surface_id, `action is not on source surface: ${transition.action_id}`);
    if (transition.to_surface_id) assert.ok(surfaces.has(transition.to_surface_id), `transition ${transition.id} has unknown target`);
    if (transition.result_state_id) {
      const target = transition.to_surface_id ?? transition.from_surface_id;
      assert.ok(surfaces.get(target).has(transition.result_state_id), `state does not belong to transition target: ${transition.result_state_id}`);
    }
  }
}
console.log(`✔ Experience Artifact valid: ${artifact.id} (schema v${artifact.schema_version}, ${artifact.surfaces.length} surfaces, ${artifact.flows.length} flows)`);
