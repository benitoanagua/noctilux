import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const packageRoot = process.cwd();
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "noctilux-package-consumer-"));

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", stdio: "pipe" });
  if (result.status !== 0) {
    throw new Error(
      command + " " + args.join(" ") + " failed in " + cwd + "\n" +
      result.stdout + "\n" + result.stderr
    );
  }
  return result.stdout.trim();
}

try {
  const packed = JSON.parse(run("npm", ["pack", "--json", "--pack-destination", tempRoot], packageRoot));
  assert.equal(packed.length, 1, "npm pack creates exactly one package archive");
  const archive = path.join(tempRoot, packed[0].filename);
  assert.ok(fs.existsSync(archive), "packed archive exists");

  const consumer = path.join(tempRoot, "consumer");
  fs.mkdirSync(consumer);
  run("npm", ["init", "-y"], consumer);
  run("npm", ["install", "--no-audit", "--no-fund", "--ignore-scripts", archive], consumer);

  const cli = path.join(consumer, "node_modules/noctilux/bin/noctilux.mjs");
  const cliExecutable = path.join(consumer, "node_modules/.bin/noctilux");
  assert.ok(fs.existsSync(cliExecutable), "npm registers the noctilux CLI executable");
  run(cliExecutable, ["--help"], consumer);
  run("node", [cli, "--help"], consumer);
  const starter = path.join(consumer, "starter");
  run("node", [cli, "init", starter], consumer);
  run("node", [
    cli,
    "validate",
    path.join(starter, "experience.json"),
    "--project-conventions",
    path.join(starter, "noctilux.conventions.json")
  ], consumer);

  const smoke = String.raw`
    const assert = require("node:assert/strict");
    const cjs = require("noctilux");
    assert.ok(cjs && typeof cjs === "object", "CommonJS package entry loads");
    const tokens = require("noctilux/tokens.json");
    assert.ok(tokens && Object.keys(tokens).length > 0, "published token JSON export loads");
    const conventionsSchema = require("noctilux/project-conventions.schema");
    assert.equal(conventionsSchema.$id, "urn:noctilux:project-conventions:1.0.0", "project conventions schema export loads");
    const tailwind = require("noctilux/tailwind");
    assert.ok(tailwind && tailwind.theme && tailwind.theme.extend, "Tailwind preset export loads");
    assert.ok(require.resolve("noctilux/css"), "CSS export resolves");
    const cssPath = require.resolve("noctilux/css");
    assert.ok(require("node:fs").statSync(cssPath).size > 0, "published CSS is non-empty");
    import("noctilux").then((esm) => {
      assert.ok(esm && Object.keys(esm).length > 0, "ESM package entry loads");
    }).catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
  `;
  run("node", ["-e", smoke], consumer);
  console.log("✔ External consumer can install Noctilux and load CommonJS, ESM, CSS, tokens, Tailwind, project conventions schema and CLI scaffold");
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
