#!/usr/bin/env node
// Lint del contrato Noctilux. Uso: node lint.mjs [--src <dir de código>]... [--css <dir css>]
// Funciona sobre cualquier stack: escanea html, heex, eex, erb, jinja, njk, vue, svelte, astro, jsx, tsx, ex, php.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const get = (flag) => args.flatMap((a, i) => (a === flag ? [args[i + 1]] : []));
const srcDirs = get("--src").length ? get("--src") : ["src", "examples", "packages/react/src", "packages/phoenix/lib"];
const cssDirs = get("--css").length ? get("--css") : ["src/css", "examples/html"];
const TEMPLATES = /\.(html|heex|eex|erb|jinja2?|njk|vue|svelte|astro|jsx|tsx|ex|php|liquid)$/;
const walk = (d) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === "node_modules" || e.name === "dist" || e.name.startsWith(".") ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]) : [];
let fail = 0; const report = (title, rows) => { console.log(`▸ ${title}`); rows.slice(0, 15).forEach((r) => console.log("   " + r)); if (rows.length) fail = 1; };

const tpl = srcDirs.flatMap(walk).filter((f) => TEMPLATES.test(f));
const css = cssDirs.flatMap(walk).filter((f) => f.endsWith(".css"));
const lines = (files, re, skip) => files.flatMap((f) => fs.readFileSync(f, "utf8").split("\n").flatMap((l, i) => re.test(l) && !(skip && skip(f, l)) ? [`${f}:${i + 1}: ${l.trim().slice(0, 100)}`] : []));

report('style= que no sea solo variables --nx-*', lines(tpl, /\bstyle=(\{?["'`{])(?!\s*["'`]?--nx-)/, (f, l) => /style=\{\{\s*\[["']--nx-/.test(l)));
report("utilidades en class (flex, grid, p-N, m*-N, w-full, text-xs/sm/lg)", lines(tpl, /class(Name)?=\{?["'`][^"'`]*\b(flex|grid|p[trblxy]?-\d+|m[trblxy]?-\d+|w-full|text-(xs|sm|lg))\b/));
report("hex / rgba crudos en CSS (fuera de tokens)", lines(css, /#[0-9a-fA-F]{6}\b|rgba\(/, (f, l) => /tokens\.css/.test(f) || /svg|%23|\/\*/.test(l)));
const text = css.map((f) => fs.readFileSync(f, "utf8")).join("\n");
const used = new Set([...text.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]));
const def = new Set([...text.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
const runtime = new Set(["--nx-progress"]);
report("variables var(--x) sin definir", [...used].filter((x) => !def.has(x) && !runtime.has(x)));
const unp = [...text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(["'])(?:\\.|(?!\1).)*\1|url\([^)]*\)/g, "").matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]).filter((c) => !/^(nx-|phx-|lucide)/.test(c));
report("clases CSS sin prefijo nx-", [...new Set(unp)]);
console.log(fail ? "✘ violaciones encontradas" : "✔ Noctilux: contrato OK"); process.exit(fail);
