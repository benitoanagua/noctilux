#!/usr/bin/env node
// Generador de tokens Noctilux por target.
// Lee packages/tokens/tokens.json (DTCG, única fuente de verdad) y emite:
//   - Web: tokens.css (variables --nx-*), dist/tokens.json plano, dist/tailwind-preset.cjs
//   - Compose: NoctiluxTokens.kt (si existe el directorio de destino)
// Reporta en consola y GENERATION_REPORT.md los tokens que no pueda representar
// en cada target, sin degradar en silencio.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve("..");
const SRC = path.join(ROOT, "tokens", "tokens.json");
const DIST_WEB = path.resolve("src/css");
const DIST_COMPOSE_DIR = path.resolve("../tokens/targets/compose");
const REPORT = path.resolve("GENERATION_REPORT.md");
const DIST = path.resolve("dist");

const doc = JSON.parse(fs.readFileSync(SRC, "utf8"));
const tokens = doc.$designTokens.tokens;

const reportLines = ["# Informe de generación de tokens", "", `Generado: ${new Date().toISOString()}`, "", "## Tokens no representables por target", ""];
let failures = 0;

function note(target, group, name, reason) {
  failures += 1;
  reportLines.push(`- [${target}] ${group}.${name}: ${reason}`);
}

// Convierte camelCase a kebab-case para nombres de variable CSS web.
// Ejemplos: focusRing → focus-ring, borderControl → border-control, durationFast → duration-fast.
function toKebab(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

// Resuelve una referencia DTCG anidada {grupo.nivel.nombre} o devuelve el valor literal.
function resolveRef(ref, visited = new Set()) {
  if (typeof ref !== "string" || !ref.startsWith("{") || !ref.endsWith("}")) return ref;
  const inner = ref.slice(1, -1);
  if (visited.has(inner)) return ref;
  visited.add(inner);
  const parts = inner.split(".");
  let node = tokens;
  for (const p of parts) {
    if (!node || typeof node !== "object" || !Object.hasOwn(node, p)) return ref;
    node = node[p];
  }
  // Si el resultado es otro objeto con $value, resuelve recursivamente su valor.
  if (node && node.$value !== undefined) {
    if (typeof node.$value === "string" && node.$value.startsWith("{") && node.$value.endsWith("}")) {
      return resolveRef(node.$value, visited);
    }
    return node.$value;
  }
  return node;
}

// Devuelve el $value resuelto de un token (sigue referencias).
function tokenValue(token, visited = new Set()) {
  let v = token.$value;
  if (typeof v === "string" && v.startsWith("{") && v.endsWith("}")) {
    return resolveRef(v, visited);
  }
  return v;
}

// Para un objeto shadow con color referenciado, resuelve el color anidado.
function resolveShadow(shadow) {
  const color = typeof shadow.color === "string" && shadow.color.startsWith("{") ? resolveRef(shadow.color) : shadow.color;
  return { ...shadow, color };
}

const tokenNameCounts = new Map();
for (const [group, levels] of Object.entries(tokens)) {
  for (const ltokens of Object.values(levels)) {
    for (const name of Object.keys(ltokens)) {
      const key = `${group}:${toKebab(name)}`;
      tokenNameCounts.set(key, (tokenNameCounts.get(key) ?? 0) + 1);
    }
  }
}

function tokenOutputName(group, level, name) {
  const kebab = toKebab(name);
  const collides = (tokenNameCounts.get(`${group}:${kebab}`) ?? 0) > 1;
  const namespace = collides && level !== "semantic" ? `${level}-` : "";
  return `--nx-${group}-${namespace}${kebab}`;
}

function cssVarFor(group, name) {
  return `--nx-${group}-${name}`;
}

function emitCss() {
  const out = [];
  out.push("/* ════════════════════════════════════════════════════════════════════");
  out.push("   Noctilux — Tokens (GENERADO desde packages/tokens/tokens.json).");
  out.push("   No editar a mano; regenerar con `npm run generate-tokens`.");
  out.push("   Formato DTCG (W3C Design Tokens). Niveles: primitives → semantic → component.");
  out.push("   ════════════════════════════════════════════════════════════════════ */");
  out.push("");
  out.push(":root {");

  for (const [group, gtokens] of Object.entries(tokens)) {
    for (const [level, ltokens] of Object.entries(gtokens)) {
      for (const [name, token] of Object.entries(ltokens)) {
        const v = tokenValue(token);
        let cssValue;
        try {
          if (token.$type === "color") {
            if (v && typeof v === "object" && v.r !== undefined) {
              cssValue = `rgb(${v.r} ${v.g} ${v.b}${v.a !== undefined ? ` / ${v.a}` : ""})`;
            } else {
              cssValue = String(v);
            }
          } else if (token.$type === "dimension") {
            cssValue = `${v}${token.$unit}`;
          } else if (token.$type === "duration") {
            cssValue = `${v}${token.$unit}`;
          } else if (token.$type === "easing") {
            cssValue = String(v);
          } else if (token.$type === "shadow") {
            const s = resolveShadow(v);
            let colorStr;
            if (s.color && typeof s.color === "object" && s.color.r !== undefined) {
              colorStr = `rgb(${s.color.r} ${s.color.g} ${s.color.b} / ${s.color.a !== undefined ? s.color.a : 1})`;
            } else {
              colorStr = String(s.color);
            }
            cssValue = `${s.offsetX}px ${s.offsetY}px ${s.blur}px ${s.spread}px ${colorStr}`;
          } else if (token.$type === "fontFamily") {
            cssValue = JSON.stringify(v);
          } else {
            cssValue = String(v);
          }
        } catch (e) {
          note("web", group, `${level}.${name}`, `no se pudo renderizar: ${e.message}`);
          cssValue = String(v);
        }
        const varName = tokenOutputName(group, level, name);
        out.push(`  ${varName}: ${cssValue};`);
      }
    }
  }

  out.push("");
  out.push("  /* Reduced motion: colapsar duraciones y desactivar animaciones continuas */");
  out.push("  @media (prefers-reduced-motion: reduce) {");
  out.push("    --nx-motion-duration-instant: 1ms;");
  out.push("    --nx-motion-duration-fast: 1ms;");
  out.push("    --nx-motion-duration-base: 1ms;");
  out.push("    --nx-motion-duration-slow: 1ms;");
  out.push("  }");
  out.push("}");
  out.push("");

  fs.mkdirSync(DIST_WEB, { recursive: true });
  fs.writeFileSync(path.join(DIST_WEB, "tokens.css"), out.join("\n") + "\n");
  console.log("✔ tokens.css generado");
}

function emitTokensJson() {
  const flat = {};
  for (const [group, gtokens] of Object.entries(tokens)) {
    for (const [level, ltokens] of Object.entries(gtokens)) {
      for (const [name, token] of Object.entries(ltokens)) {
        flat[tokenOutputName(group, level, name)] = tokenValue(token);
      }
    }
  }
  fs.mkdirSync(DIST, { recursive: true });
  fs.writeFileSync(path.join(DIST, "tokens.json"), JSON.stringify(flat, null, 2));
  console.log("✔ dist/tokens.json generado (plano)");
}

function emitTailwind() {
  const colors = {};
  const radii = {};
  const spacing = {};
  const shadows = {};
  for (const [group, gtokens] of Object.entries(tokens)) {
    for (const [level, ltokens] of Object.entries(gtokens)) {
      for (const [name, token] of Object.entries(ltokens)) {
        const twKey = tokenOutputName(group, level, name).replace(/^--nx-/, "nx-");
        if (token.$type === "color") {
          colors[twKey] = `var(${tokenOutputName(group, level, name)})`;
        }
        if (token.$type === "dimension" && name.startsWith("radius")) {
          const twRadius = tokenOutputName(group, level, name).replace(/^--nx-sizing-/, "");
          radii["nx-" + twRadius] = `var(${tokenOutputName(group, level, name)})`;
        }
        if (token.$type === "dimension" && name.startsWith("space")) {
          const twSpacing = tokenOutputName(group, level, name).replace(/^--nx-sizing-/, "").replace(/^((?:primitive-|component-)?)(?:space-?)/, "$1");
          spacing["nx-" + twSpacing] = `var(${tokenOutputName(group, level, name)})`;
        }
        if (token.$type === "shadow") {
          shadows[twKey] = `var(${tokenOutputName(group, level, name)})`;
        }
      }
    }
  }
  const preset = `// Generated from packages/tokens/tokens.json (DTCG). Do not edit by hand.
module.exports = { theme: { extend: {
  colors: ${JSON.stringify(colors, null, 2)},
  borderRadius: ${JSON.stringify(radii, null, 2)},
  spacing: ${JSON.stringify(spacing, null, 2)},
  boxShadow: ${JSON.stringify(shadows, null, 2)}
} } };
`;
  fs.mkdirSync(DIST, { recursive: true });
  fs.writeFileSync(path.join(DIST, "tailwind-preset.cjs"), preset);
  console.log("✔ dist/tailwind-preset.cjs generado");
}

function emitCompose() {
  fs.mkdirSync(DIST_COMPOSE_DIR, { recursive: true });
  const composePath = path.join(DIST_COMPOSE_DIR, "NoctiluxTokens.kt");
  const kt = [
    "package noctilux.tokens",
    "",
    "// GENERATED from packages/tokens/tokens.json (DTCG). Do not edit by hand.",
    "// Each DTCG level has its own Kotlin object to prevent property collisions.",
    "// Migration: NoctiluxTokens.Color.Semantic.accent (instead of Color.accent).",
    "import androidx.compose.ui.unit.dp",
    "import androidx.compose.ui.unit.sp",
    "",
    "object NoctiluxTokens {",
  ];
  const levelName = (level) => level[0].toUpperCase() + level.slice(1);

  kt.push("  object Color {");
  for (const [level, ltokens] of Object.entries(tokens.color)) {
    kt.push(`    object ${levelName(level)} {`);
    for (const [name, token] of Object.entries(ltokens)) {
      const v = tokenValue(token);
      if (v && typeof v === "object" && v.r !== undefined) {
        const a = v.a !== undefined ? Math.round(v.a * 255) : 255;
        kt.push(`      val ${name} = android.graphics.Color.argb(${a}, ${v.r}, ${v.g}, ${v.b})`);
      }
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Dp {");
  for (const [level, ltokens] of Object.entries(tokens.sizing)) {
    kt.push(`    object ${levelName(level)} {`);
    for (const [name, token] of Object.entries(ltokens)) {
      const v = tokenValue(token);
      if (token.$type === "dimension" && typeof v === "number" && !name.startsWith("text")) {
        kt.push(`      val ${name} = ${v}.dp`);
      }
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Sp {");
  for (const [level, ltokens] of Object.entries(tokens.sizing)) {
    kt.push(`    object ${levelName(level)} {`);
    for (const [name, token] of Object.entries(ltokens)) {
      const v = tokenValue(token);
      if (token.$type === "dimension" && name.startsWith("text") && typeof v === "number") {
        kt.push(`      val ${name} = ${v}.sp`);
      }
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Duration {");
  for (const [level, ltokens] of Object.entries(tokens.motion)) {
    kt.push(`    object ${levelName(level)} {`);
    for (const [name, token] of Object.entries(ltokens)) {
      const v = tokenValue(token);
      if (token.$type === "duration" && typeof v === "number") {
        kt.push(`      val ${name} = ${v}L`);
      }
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Shadow {");
  for (const [level, ltokens] of Object.entries(tokens.shadow)) {
    kt.push(`    object ${levelName(level)} {`);
    for (const [name, token] of Object.entries(ltokens)) {
      const v = resolveShadow(tokenValue(token));
      if (v && v.blur !== undefined) {
        note("compose", "shadow", name, "No hay equivalente directo en Compose Elevation; la definición queda documentada para traducción manual");
        kt.push(`      // ${name}: color=${JSON.stringify(v.color)}, blur=${v.blur}, spread=${v.spread}, offset=(${v.offsetX},${v.offsetY}), opacity=${v.opacity}`);
      }
    }
    kt.push("    }");
  }
  kt.push("  }");

  // Estas conversiones requieren APIs de Compose específicas y permanecen como excepciones explícitas.
  for (const [name] of Object.entries(tokens.font?.semantic ?? {})) {
    note("compose", "font", name, "Compose requiere androidx.compose.ui.text.font.FontFamily; traducción manual documentada");
  }
  for (const [name, token] of Object.entries(tokens.motion?.semantic ?? {})) {
    if (token?.$type === "easing") {
      note("compose", "motion", name, "Traducir cubic-bezier a una clase Easing de Compose");
    }
  }

  kt.push("}", "");
  fs.writeFileSync(composePath, kt.join("\n"));
  console.log("✔ NoctiluxTokens.kt generado con namespaces por nivel");
}

emitCss();
emitTokensJson();
emitTailwind();
emitCompose();

fs.writeFileSync(REPORT, reportLines.join("\n") + "\n");
console.log(failures === 0 ? "✔ Sin tokens no representables" : `⚠ ${failures} token(es) no representable(s) — ver GENERATION_REPORT.md`);
