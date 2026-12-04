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

  const smoke = String.raw`
    const assert = require("node:assert/strict");
    const path = require("node:path");
    const packageRoot = path.dirname(require.resolve("noctilux/package.json", { paths: [process.cwd()] }));
    const cjs = require("noctilux");
    assert.ok(cjs && typeof cjs === "object", "CommonJS package entry loads");
    const tokens = require("noctilux/tokens.json");
    assert.ok(tokens && Object.keys(tokens).length > 0, "published token JSON export loads");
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
  console.log("✔ External consumer can install Noctilux and load its CommonJS, ESM, CSS, tokens and Tailwind exports");
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
