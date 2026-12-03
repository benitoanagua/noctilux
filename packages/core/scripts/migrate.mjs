#!/usr/bin/env node
// Codemod: reescribe clases y variables heredadas a Noctilux usando un mapa JSON.
// Uso: node migrate.mjs <mapa.json> <dir>... [--write]     (sin --write = dry-run)
import fs from "node:fs";
import path from "node:path";
const [mapFile, ...rest] = process.argv.slice(2);
const write = rest.includes("--write"); const dirs = rest.filter((a) => a !== "--write");
const { classes, tokens } = JSON.parse(fs.readFileSync(mapFile, "utf8"));
const EXT = /\.(html|heex|eex|erb|jinja2?|njk|vue|svelte|astro|jsx|tsx|ex|php|liquid|css)$/;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (/^(node_modules|dist|_build|deps|\.)/.test(e.name) ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]);
const swapClasses = (s) => s.replace(/(?<![\w-])[a-zA-Z_][\w-]*/g, (w) => classes[w] ?? w);
let changed = 0;
for (const f of dirs.flatMap(walk).filter((f) => EXT.test(f))) {
  let t = fs.readFileSync(f, "utf8"), o = t;
  if (f.endsWith(".css")) t = t.replace(/\.([a-zA-Z_][\w-]*)/g, (m, c) => (classes[c] ? "." + classes[c] : m));
  else t = t.replace(/\bclass(Name)?=(\{\[?|"|'|`)([^"'`]*?)(?="|'|`|\]?\})/gs, (m, n, q, body) => m.replace(body, swapClasses(body)));
  for (const [a, b] of Object.entries(tokens).sort((x, y) => y[0].length - x[0].length)) t = t.split(`var(${a})`).join(`var(${b})`).split(`${a}:`).join(`${b}:`);
  if (t !== o) { changed++; console.log((write ? "✎ " : "~ ") + f); if (write) fs.writeFileSync(f, t); }
}
console.log(`${changed} archivo(s) ${write ? "modificados" : "a modificar (dry-run)"}`);
