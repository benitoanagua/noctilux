import fs from "node:fs";
import assert from "node:assert/strict";

const lockPath = new URL("../package-lock.json", import.meta.url);
const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
const resolved = Object.entries(lock.packages ?? {})
  .filter(([, entry]) => entry.resolved)
  .map(([name, entry]) => ({ name, resolved: entry.resolved }));

assert.ok(resolved.length > 0, "lockfile contains resolved package URLs");

const invalid = resolved.filter(({ resolved: uri }) =>
  !uri.startsWith("https://registry.npmjs.org/")
);

if (invalid.length) {
  console.error("Non-canonical package registry URLs found:");
  for (const entry of invalid) console.error(` - ${entry.name}: ${entry.resolved}`);
  process.exit(1);
}

console.log(`✔ ${resolved.length} lockfile package URLs use registry.npmjs.org`);
