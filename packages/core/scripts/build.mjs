import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const dist = "dist";
fs.mkdirSync(dist, { recursive: true });
// Limpiar solo lo que build regenera; dist/tokens.json y dist/tailwind-preset.cjs
// son generados por scripts/generate-tokens.mjs y no deben borrarse aquí.
for (const d of ["contracts", "experience", "design", "codegen", "patterns"]) {
  fs.rmSync(path.join(dist, d), { recursive: true, force: true });
}
for (const f of ["noctilux.css", "noctilux.min.css", "noctilux.esm.js", "noctilux.cjs", "noctilux.cjs.js", "noctilux.iife.js", "noctilux.d.ts"]) {
  fs.rmSync(path.join(dist, f), { force: true });
}
fs.mkdirSync(`${dist}/contracts`, { recursive: true });
fs.mkdirSync(`${dist}/experience`, { recursive: true });
fs.mkdirSync(`${dist}/design`, { recursive: true });
fs.mkdirSync(`${dist}/codegen`, { recursive: true });
fs.copyFileSync("src/experience/index.js", `${dist}/experience/index.js`);
fs.copyFileSync("src/design/index.js", `${dist}/design/index.js`);
fs.copyFileSync("src/codegen/index.js", `${dist}/codegen/index.js`);
for (const file of ["composition-rules.json", "composition-rules.schema.json", "experience.schema.json", "project-conventions.schema.json", "design-source.schema.json"]) {
  fs.copyFileSync(`src/contracts/${file}`, `${dist}/contracts/${file}`);
}
const external = ["https://*"];

await build({ entryPoints: ["src/css/noctilux.css"], bundle: true, external, outfile: `${dist}/noctilux.css` });
await build({ entryPoints: ["src/css/noctilux.css"], bundle: true, external, minify: true, outfile: `${dist}/noctilux.min.css` });
for (const dir of ["patterns"]) {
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

await build({ entryPoints: ["src/js/noctilux.js"], bundle: true, format: "esm", outfile: `${dist}/noctilux.esm.js` });
await build({ entryPoints: ["src/js/noctilux.js"], bundle: true, format: "cjs", outfile: `${dist}/noctilux.cjs` });
await build({ entryPoints: ["src/js/noctilux.js"], bundle: true, format: "iife", globalName: "Noctilux", minify: true, outfile: `${dist}/noctilux.iife.js`,
  footer: { js: "Noctilux=Noctilux.default?Object.assign(Noctilux.default,Noctilux):Noctilux;" } });
fs.copyFileSync("src/js/noctilux.d.ts", `${dist}/noctilux.d.ts`);

// Build React adapter distributables; React and Noctilux remain peer dependencies.
const reactDist = path.resolve("../react/dist");
fs.mkdirSync(reactDist, { recursive: true });
await build({
  entryPoints: ["../react/src/index.tsx"],
  bundle: true,
  format: "esm",
  platform: "neutral",
  jsx: "automatic",
  external: ["react", "react-dom", "noctilux"],
  outfile: path.join(reactDist, "index.js"),
});
await build({
  entryPoints: ["../react/src/index.tsx"],
  bundle: true,
  format: "cjs",
  platform: "node",
  jsx: "automatic",
  external: ["react", "react-dom", "noctilux"],
  outfile: path.join(reactDist, "index.cjs"),
});
fs.copyFileSync("../react/types/index.d.ts", path.join(reactDist, "index.d.ts"));
console.log("✔ React adapter ESM/CJS + types generado");

// tokens.json se genera desde packages/tokens/tokens.json con `npm run generate-tokens`.
// tailwind-preset.cjs se genera desde packages/tokens/tokens.json con `npm run generate-tokens`.

const size = (f) => (fs.statSync(path.join(dist, f)).size / 1024).toFixed(1) + " kB";
for (const f of ["noctilux.css", "noctilux.min.css", "noctilux.esm.js", "noctilux.cjs", "noctilux.iife.js", "tokens.json", "tailwind-preset.cjs"]) console.log(f.padEnd(24), size(f));
