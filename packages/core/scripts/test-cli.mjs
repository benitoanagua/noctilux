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
assert.match(help.stdout, /translate-design/);
assert.match(help.stdout, /generate/);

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

  const design = path.resolve(root, "../../examples/design/product-management.json");
  const translatedPath = path.join(tempRoot, "translated-experience.json");
  const translated = run(["translate-design", design, "--output", translatedPath]);
  assert.equal(translated.status, 0, translated.stderr);
  assert.ok(fs.existsSync(translatedPath));
  const translatedArtifact = JSON.parse(fs.readFileSync(translatedPath, "utf8"));
  assert.equal(translatedArtifact.schema_version, "0.2.0");
  assert.equal(translatedArtifact.id, "product-management-design");
  const refusesTranslationOverwrite = run(["translate-design", design, "--output", translatedPath]);
  assert.equal(refusesTranslationOverwrite.status, 1);
  assert.match(refusesTranslationOverwrite.stderr, /Refusing to overwrite/);
  const forceTranslation = run(["translate-design", design, "--output", translatedPath, "--force"]);
  assert.equal(forceTranslation.status, 0, forceTranslation.stderr);

  for (const target of ["react", "django", "laravel", "rails", "phoenix"]) {
    const output = path.join(tempRoot, `generated-${target}`);
    const generated = run(["generate", translatedPath, "--target", target, "--output", output]);
    assert.equal(generated.status, 0, generated.stderr);
    assert.ok(fs.existsSync(path.join(output, "experience.json")));
    assert.ok(fs.existsSync(path.join(output, "noctilux.codegen.json")));
    assert.ok(fs.existsSync(path.join(output, "README.md")));
    const refusesOverwrite = run(["generate", translatedPath, "--target", target, "--output", output]);
    assert.equal(refusesOverwrite.status, 1);
    assert.match(refusesOverwrite.stderr, /Refusing to overwrite/);
    const force = run(["generate", translatedPath, "--target", target, "--output", output, "--force"]);
    assert.equal(force.status, 0, force.stderr);
  }

  const invalid = path.join(tempRoot, "invalid.json");
  fs.writeFileSync(invalid, "{ invalid", "utf8");
  const invalidResult = run(["validate", invalid]);
  assert.equal(invalidResult.status, 1);
  assert.match(invalidResult.stderr, /Cannot read Experience Artifact/);
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

console.log("✔ CLI: init, validate, normalize, resolve-visual, overwrite protection and error handling");
