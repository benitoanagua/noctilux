#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const contractPath = path.join(root, "src/contracts/composition-rules.json");
const schemaPath = path.join(root, "src/contracts/composition-rules.schema.json");
const contract = JSON.parse(fs.readFileSync(contractPath, "utf8"));
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));

for (const key of schema.required) {
  assert.ok(Object.hasOwn(contract, key), `falta propiedad requerida: ${key}`);
  assert.ok(Object.hasOwn(schema.properties, key), `el schema no declara la propiedad: ${key}`);
}
assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema", "schema debe declarar JSON Schema 2020-12");
assert.equal(schema.type, "object", "schema debe describir un objeto");
assert.equal(contract.engine, "Noctilux");
assert.match(contract.contract_version, /^\d+\.\d+\.\d+$/);
assert.equal(contract.visual_contract.token_prefix, "--nx-");
assert.equal(contract.visual_contract.generated_output_is_editable, false);
assert.equal(contract.recipe_contract.opt_in, true);
assert.ok(contract.recipe_contract.minimum_independent_contexts_for_promotion >= 2);

const ids = contract.principles.map((rule) => rule.id);
assert.equal(new Set(ids).size, ids.length, "los IDs de principios deben ser únicos");
const expectedPrinciples = [
  "task-first", "local-first", "reuse-semantics", "token-boundaries",
  "recipes-opt-in", "accessible-behavior", "domain-ownership",
  "abstraction-evidence", "no-invented-api", "verifiable-changes"
];
for (const id of expectedPrinciples) assert.ok(ids.includes(id), `falta principio: ${id}`);
for (const rule of contract.principles) {
  assert.ok(rule.rule.length > 0, `regla vacía: ${rule.id}`);
  assert.ok(rule.checks.length > 0, `sin checks: ${rule.id}`);
  assert.ok(["agent", "review", "automated-and-review"].includes(rule.enforcement), `enforcement inválido: ${rule.id}`);
}

const expectedOrder = [
  "task_and_states", "application_local_composition", "existing_semantics_and_behavior",
  "shared_visual_tokens", "equivalent_opt_in_recipe", "new_shared_abstraction_only_with_evidence"
];
assert.deepEqual(contract.decision_order, expectedOrder, "el orden de decisión debe conservar el modelo de composición");
for (const item of ["data", "authorization", "domain_validation", "persistence"]) {
  assert.ok(contract.recipe_contract.application_owned_responsibilities.includes(item), `recipe intenta apropiarse de ${item}`);
}
for (const item of ["business_rules", "permissions", "product_workflows"]) {
  assert.ok(contract.domain_boundaries.application_owned.includes(item), `límite de dominio omitido: ${item}`);
}
for (const item of ["semantic_html", "keyboard_operation", "visible_focus", "reduced_motion"]) {
  assert.ok(contract.accessibility.minimum_requirements.includes(item), `requisito de accesibilidad omitido: ${item}`);
}

const tokenSource = path.join(root, "src/css/tokens.css");
const recipeSource = path.join(root, "src/css/patterns");
assert.ok(fs.existsSync(tokenSource), "no existe la fuente de tokens declarada");
assert.ok(fs.existsSync(recipeSource), "no existe el directorio de recipes declarado");
const tokenCss = fs.readFileSync(tokenSource, "utf8");
assert.match(tokenCss, /--nx-[a-z0-9-]+\s*:/, "no se encontraron definiciones de tokens --nx-*");

console.log(`✔ Contrato de composición válido (v${contract.contract_version}, ${contract.principles.length} principios)`);
