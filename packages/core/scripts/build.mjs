import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const dist = "dist";
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.mkdirSync(`${dist}/contracts`, { recursive: true });
for (const file of ["composition-rules.json", "composition-rules.schema.json"]) {
  fs.copyFileSync(`src/contracts/${file}`, `${dist}/contracts/${file}`);
}
const external = ["https://*"];

// CSS base (completo y minificado) + patrones y temas sueltos (opt-in).
await build({ entryPoints: ["src/css/noctilux.css"], bundle: true, external, outfile: `${dist}/noctilux.css` });
await build({ entryPoints: ["src/css/noctilux.css"], bundle: true, external, minify: true, outfile: `${dist}/noctilux.min.css` });
for (const dir of ["themes", "patterns"]) {
  const copyTree = (from, to) => {
    fs.mkdirSync(to, { recursive: true });
    for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
      const src = path.join(from, entry.name);
      const dst = path.join(to, entry.name);
      if (entry.isDirectory()) copyTree(src, dst);
      else if (entry.isFile()) fs.copyFileSync(src, dst);
    }
  };
  copyTree(`src/css/${dir}`, `${dist}/${dir}`);
}

// JS: ESM para bundlers, IIFE para <script>.
await build({ entryPoints: ["src/js/noctilux.js"], bundle: true, format: "esm", outfile: `${dist}/noctilux.esm.js` });
await build({ entryPoints: ["src/js/noctilux.js"], bundle: true, format: "iife", globalName: "Noctilux", minify: true, outfile: `${dist}/noctilux.iife.js`,
  footer: { js: "Noctilux=Noctilux.default?Object.assign(Noctilux.default,Noctilux):Noctilux;" } });
fs.copyFileSync("src/js/noctilux.d.ts", `${dist}/noctilux.d.ts`);

// Tokens → JSON + preset de Tailwind (la fuente de verdad es src/css/tokens.css).
const css = fs.readFileSync("src/css/tokens.css", "utf8");
const root = css.match(/:root\s*\{([\s\S]*?)\n\}/)[1].replace(/\/\*[\s\S]*?\*\//g, "");
const tokens = {};
for (const m of root.matchAll(/(--nx-[a-z0-9-]+)\s*:\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();
fs.writeFileSync(`${dist}/tokens.json`, JSON.stringify(tokens, null, 2));
const v = (n) => `var(${n})`;
const pick = (re) => Object.fromEntries(Object.keys(tokens).filter((k) => re.test(k)).map((k) => [k.replace(re, "").replace(/^-/, "") || "DEFAULT", v(k)]));
fs.writeFileSync(`${dist}/tailwind-preset.cjs`, `// Generado desde tokens.css. Uso: presets: [require("noctilux/tailwind")]
module.exports = { theme: { extend: {
  colors: { nx: ${JSON.stringify({ accent: v("--nx-accent"), "accent-strong": v("--nx-accent-strong"), info: v("--nx-info"), danger: v("--nx-danger"), warning: v("--nx-warning"), bg: v("--nx-bg"), surface: v("--nx-surface"), "surface-2": v("--nx-surface-2"), text: v("--nx-text"), muted: v("--nx-muted"), border: v("--nx-border") }, null, 2)} },
  borderRadius: ${JSON.stringify(Object.fromEntries(Object.entries(pick(/^--nx-radius/)).map(([k, x]) => [k === "DEFAULT" ? "nx" : "nx-" + k, x])), null, 2)},
  spacing: ${JSON.stringify(Object.fromEntries(Object.keys(tokens).filter((k) => /^--nx-space-/.test(k)).map((k) => ["nx-" + k.replace("--nx-space-", ""), v(k)])), null, 2)},
  fontFamily: { "nx-sans": [${JSON.stringify(v("--nx-font-sans"))}], "nx-mono": [${JSON.stringify(v("--nx-font-mono"))}] },
  boxShadow: { "nx-glow-sm": ${JSON.stringify(v("--nx-glow-sm"))}, "nx-glow-md": ${JSON.stringify(v("--nx-glow-md"))}, "nx-glow-lg": ${JSON.stringify(v("--nx-glow-lg"))} }
} } };
`);
const size = (f) => (fs.statSync(path.join(dist, f)).size / 1024).toFixed(1) + " kB";
for (const f of ["noctilux.css", "noctilux.min.css", "noctilux.esm.js", "noctilux.iife.js", "tokens.json", "tailwind-preset.cjs"]) console.log(f.padEnd(24), size(f));
