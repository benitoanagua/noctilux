#!/usr/bin/env node
// Comprueba razones de contraste (WCAG 2.2) de pares de tokens declarados.
// Lee dist/tokens.json (plano, generado por scripts/generate-tokens.mjs).
// Cada entrada: { nombre, foreground, background, minimo }.
// Falla (exit 1) si algun par queda por debajo del umbral: usado por `npm run lint`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, "..");
const TOKENS = path.join(ROOT, "dist", "tokens.json");

function parseColor(value) {
  // Soporta: {r,g,b[,a]} (de dist/tokens.json) o string "rgb(r g b / a)" / hex.
  if (value && typeof value === "object" && value.r !== undefined) {
    return { r: value.r, g: value.g, b: value.b, a: value.a !== undefined ? value.a : 1 };
  }
  if (typeof value === "string") {
    const m = value.match(/rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+))?\s*\)/i);
    if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] ? +m[4] : 1 };
    const h = value.match(/^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/);
    if (h) return { r: parseInt(h[1], 16), g: parseInt(h[2], 16), b: parseInt(h[3], 16), a: 1 };
  }
  return null;
}

function lin(c) { c = c / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
function lum(c) { return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); }
function contrast(fg, bg) {
  const l1 = lum(fg) + 0.05; const l2 = lum(bg) + 0.05;
  return l1 > l2 ? l1 / l2 : l2 / l1;
}

const tokens = JSON.parse(fs.readFileSync(TOKENS, "utf8"));
function get(name) {
  const v = tokens[name];
  if (!v) throw new Error(`Token no encontrado en dist/tokens.json: ${name}`);
  return parseColor(v);
}

// Pares declarados que deben cumplir WCAG 2.2 AA.
// (foreground token, background token, minimo, donde se usa)
const CHECKS = [
  ["--nx-color-semantic-borderControl", "--nx-color-primitive-bg", 3.0, "borde de controles de formulario sobre fondo (componente UI ≥3:1)"],
  // borderDivider es divisor decorativo: exento del mínimo de componente UI (se deja para divisores decorativos).
  ["--nx-color-semantic-textMuted", "--nx-color-primitive-bg", 4.5, "texto atenuado sobre fondo"],
  ["--nx-color-semantic-text", "--nx-color-primitive-bg", 4.5, "texto principal sobre fondo"],
  ["--nx-color-semantic-textOnAccentStrong", "--nx-color-primitive-accentStrong", 4.5, "texto sobre acento fuerte (reemplaza texto blanco directo)"],
  ["--nx-color-primitive-danger", "--nx-color-primitive-bg", 3.0, "texto peligro sobre fondo"],
  ["--nx-color-primitive-warning", "--nx-color-primitive-bg", 3.0, "texto advertencia sobre fondo"],
  ["--nx-color-primitive-info", "--nx-color-primitive-bg", 3.0, "texto informativo sobre fondo"],
];

let fail = 0;
for (const [fgTok, bgTok, min, ctx] of CHECKS) {
  const fg = get(fgTok); const bg = get(bgTok);
  const ratio = contrast(fg, bg);
  const ok = ratio >= min;
  if (!ok) fail += 1;
  console.log(`${ok ? "✔" : "✘"} ${fgTok} sobre ${bgTok}: ${ratio.toFixed(2)}:1 (requiere ≥${min}:1) — ${ctx}`);
}
if (fail) {
  console.error(`\n✘ ${fail} par(es) de contraste por debajo del umbral WCAG 2.2 AA.`);
  process.exit(1);
}
console.log("\n✔ Contraste OK: todos los pares declarados cumplen WCAG 2.2 AA.");
