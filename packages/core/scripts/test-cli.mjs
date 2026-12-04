import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const cli = path.join(root, "bin/noctilux.mjs");
const artifact = path.resolve(root, "../../examples/experience/product-management.json");
const conventions = path.resolve(root, "../../examples/project/noctilux.conventions.json");

function run(args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: "utf8" });
}

const help = run(["--help"]);
assert.equal(help.status, 0, help.stderr);
assert.match(help.stdout, /noctilux init/);
assert.match(help.stdout, /resolve-visual/);

const validation = run(["validate", artifact, "--project-conventions", conventions]);
assert.equal(validation.status, 0, validation.stderr);
assert.match(validation.stdout, /Experience Artifact valid/);
assert.match(validation.stdout, /Project conventions valid/);
const reorderedOptions = run(["validate", "--project-conventions", conventions, artifact]);
assert.equal(reorderedOptions.status, 0, reorderedOptions.stderr);

const normalized = run(["normalize", artifact]);
assert.equal(normalized.status, 0, normalized.stderr);
const normalizedArtifact = JSON.parse(normalized.stdout);
assert.equal(normalizedArtifact.id, "product-management");
assert.deepEqual(Object.keys(normalizedArtifact), [...Object.keys(normalizedArtifact)].sort());

const resolved = run(["resolve-visual", artifact, "--project-conventions", conventions]);
assert.equal(resolved.status, 0, resolved.stderr);
const visual = JSON.parse(resolved.stdout);
assert.equal(visual["product-list"].visual.density, "comfortable");
assert.equal(visual["product-list"].sources.density, "experience");

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "noctilux-cli-test-"));
try {
  const project = path.join(tempRoot, "starter");
  const initialized = run(["init", project]);
  assert.equal(initialized.status, 0, initialized.stderr);
  assert.ok(fs.existsSync(path.join(project, "experience.json")));
  assert.ok(fs.existsSync(path.join(project, "noctilux.conventions.json")));

  const starterValidation = run([
    "validate",
    path.join(project, "experience.json"),
    "--project-conventions",
    path.join(project, "noctilux.conventions.json")
  ]);
  assert.equal(starterValidation.status, 0, starterValidation.stderr);

  const refuseOverwrite = run(["init", project]);
  assert.equal(refuseOverwrite.status, 1);
  assert.match(refuseOverwrite.stderr, /Refusing to overwrite/);

  const forceOverwrite = run(["init", project, "--force"]);
  assert.equal(forceOverwrite.status, 0, forceOverwrite.stderr);

  const invalid = path.join(tempRoot, "invalid.json");
  fs.writeFileSync(invalid, "{ invalid", "utf8");
  const invalidResult = run(["validate", invalid]);
  assert.equal(invalidResult.status, 1);
  assert.match(invalidResult.stderr, /Cannot read Experience Artifact/);
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

console.log("✔ CLI: init, validate, normalize, resolve-visual, overwrite protection and error handling");
