#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const files = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile()) files.push(path.relative(root, full).split(path.sep).join("/"));
  }
}
walk(path.resolve(root, "dist"));

const targets = [];
function collect(value, exportKey) {
  if (typeof value === "string") {
    targets.push({ exportKey, target: value });
    return;
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const nested of Object.values(value)) collect(nested, exportKey);
  }
}
for (const [key, value] of Object.entries(manifest.exports ?? {})) collect(value, key);

const missing = [];
for (const { exportKey, target } of targets) {
  if (!target.startsWith("./") || target.includes("../")) {
    missing.push(`${exportKey} => ${target} (invalid package-relative target)`);
    continue;
  }
  const normalized = target.slice(2);
  if (!normalized.includes("*")) {
    const full = path.resolve(root, normalized);
    if (!full.startsWith(root + path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
      missing.push(`${exportKey} => ${target}`);
    }
    continue;
  }

  const escaped = normalized.split("*").map((part) => part.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")).join(".*");
  const matcher = new RegExp(`^${escaped}$`);
  const matches = files.filter((file) => matcher.test(file));
  if (matches.length === 0) missing.push(`${exportKey} => ${target} (pattern matched no files)`);
}

if (missing.length) {
  console.error("Missing or invalid package exports:");
  for (const item of missing) console.error(` - ${item}`);
  process.exit(1);
}
console.log(`✔ ${targets.length} package export target(s) verified`);
