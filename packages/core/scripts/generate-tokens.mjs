#!/usr/bin/env node
// Generador de tokens Noctilux por target.
// Lee packages/tokens/tokens.json (DTCG, única fuente de verdad) y emite:
//   - Web: tokens.css (variables --nx-*), dist/tokens.json plano, dist/tailwind-preset.cjs
//   - Native: Kotlin Jetpack Compose, Dart/Flutter y .NET para Blazor WebAssembly.
// Los archivos de destino son generados y no deben editarse manualmente.
// Reporta tokens no representables en consola y en un informe local efímero.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve("..");
const SRC = path.join(ROOT, "tokens", "tokens.json");
const DIST_WEB = path.resolve("src/css");
const DIST_COMPOSE_DIR = path.resolve("../tokens/targets/compose/src/main/kotlin/noctilux/tokens");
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
    "// FontFamily values use Compose generic families; provide bundled font resources to use Geist.",
    "import androidx.compose.animation.core.CubicBezierEasing",
    "import androidx.compose.ui.graphics.Color as ComposeColor",
    "import androidx.compose.ui.text.font.FontFamily",
    "import androidx.compose.ui.unit.dp",
    "import androidx.compose.ui.unit.sp",
    "",
    "object NoctiluxTokens {",
    "  data class ShadowSpec(",
    "    val color: ComposeColor,",
    "    val blur: androidx.compose.ui.unit.Dp,",
    "    val spread: androidx.compose.ui.unit.Dp,",
    "    val offsetX: androidx.compose.ui.unit.Dp,",
    "    val offsetY: androidx.compose.ui.unit.Dp,",
    "    val opacity: Float",
    "  )",
    "",
  ];
  const levelName = (level) => level[0].toUpperCase() + level.slice(1);
  const kotlinFloat = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) throw new Error("Invalid Kotlin float: " + value);
    return (Object.is(number, -0) ? "0" : String(number)) + "f";
  };
  const composeColor = (value) => {
    const alpha = Math.max(0, Math.min(255, Math.round((value.a ?? 1) * 255)));
    const red = Math.max(0, Math.min(255, Math.round(value.r)));
    const green = Math.max(0, Math.min(255, Math.round(value.g)));
    const blue = Math.max(0, Math.min(255, Math.round(value.b)));
    const hex = [alpha, red, green, blue].map((part) => part.toString(16).padStart(2, "0")).join("");
    return "ComposeColor(0x" + hex.toUpperCase() + ")";
  };

  kt.push("  object Color {");
  for (const [level, ltokens] of Object.entries(tokens.color)) {
    kt.push("    object " + levelName(level) + " {");
    for (const [name, token] of Object.entries(ltokens)) {
      const value = tokenValue(token);
      if (value && typeof value === "object" && value.r !== undefined) {
        kt.push("      val " + name + " = " + composeColor(value));
      }
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Dp {");
  for (const [level, ltokens] of Object.entries(tokens.sizing)) {
    kt.push("    object " + levelName(level) + " {");
    for (const [name, token] of Object.entries(ltokens)) {
      const value = tokenValue(token);
      if (token.$type === "dimension" && typeof value === "number" && !name.startsWith("text")) {
        kt.push("      val " + name + " = " + kotlinFloat(value) + ".dp");
      }
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Sp {");
  for (const [level, ltokens] of Object.entries(tokens.sizing)) {
    kt.push("    object " + levelName(level) + " {");
    for (const [name, token] of Object.entries(ltokens)) {
      const value = tokenValue(token);
      if (token.$type === "dimension" && name.startsWith("text") && typeof value === "number") {
        kt.push("      val " + name + " = " + kotlinFloat(value) + ".sp");
      }
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Duration {");
  for (const [level, ltokens] of Object.entries(tokens.motion)) {
    kt.push("    object " + levelName(level) + " {");
    for (const [name, token] of Object.entries(ltokens)) {
      const value = tokenValue(token);
      if (token.$type === "duration" && typeof value === "number") {
        kt.push("      val " + name + " = " + value + "L");
      }
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Font {");
  for (const [level, ltokens] of Object.entries(tokens.font ?? {})) {
    kt.push("    object " + levelName(level) + " {");
    for (const [name, token] of Object.entries(ltokens)) {
      if (token.$type !== "fontFamily") continue;
      const value = tokenValue(token);
      const familyText = (Array.isArray(value) ? value.join(" ") : String(value)).toLowerCase();
      const family = /mono|code/.test(name.toLowerCase() + " " + familyText)
        ? "FontFamily.Monospace"
        : "FontFamily.SansSerif";
      kt.push("      val " + name + " = " + family);
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Easing {");
  for (const [level, ltokens] of Object.entries(tokens.motion)) {
    kt.push("    object " + levelName(level) + " {");
    for (const [name, token] of Object.entries(ltokens)) {
      if (token.$type !== "easing") continue;
      const value = tokenValue(token);
      const match = /^cubic-bezier\(\s*(-?(?:\d+\.?\d*|\.\d+))\s*,\s*(-?(?:\d+\.?\d*|\.\d+))\s*,\s*(-?(?:\d+\.?\d*|\.\d+))\s*,\s*(-?(?:\d+\.?\d*|\.\d+))\s*\)$/.exec(String(value));
      if (!match) {
        note("compose", "motion", name, "Formato easing no soportado: " + value);
        continue;
      }
      kt.push("      val " + name + " = CubicBezierEasing(" + match.slice(1).map(kotlinFloat).join(", ") + ")");
    }
    kt.push("    }");
  }
  kt.push("  }", "");

  kt.push("  object Shadow {");
  for (const [level, ltokens] of Object.entries(tokens.shadow)) {
    kt.push("    object " + levelName(level) + " {");
    for (const [name, token] of Object.entries(ltokens)) {
      const value = resolveShadow(tokenValue(token));
      if (!value || value.blur === undefined || !value.color || value.color.r === undefined) continue;
      kt.push("      val " + name + " = ShadowSpec(");
      kt.push("        color = " + composeColor(value.color) + ",");
      kt.push("        blur = " + kotlinFloat(value.blur) + ".dp,");
      kt.push("        spread = " + kotlinFloat(value.spread) + ".dp,");
      kt.push("        offsetX = " + kotlinFloat(value.offsetX) + ".dp,");
      kt.push("        offsetY = " + kotlinFloat(value.offsetY) + ".dp,");
      kt.push("        opacity = " + kotlinFloat(value.opacity));
      kt.push("      )");
    }
    kt.push("    }");
  }
  kt.push("  }", "}");

  fs.writeFileSync(composePath, kt.join("\n") + "\n");
  console.log("✔ NoctiluxTokens.kt generado con tipos nativos de Compose");
}

function nativeColorHex(value) {
  const alpha = Math.max(0, Math.min(255, Math.round((value.a ?? 1) * 255)));
  const red = Math.max(0, Math.min(255, Math.round(value.r)));
  const green = Math.max(0, Math.min(255, Math.round(value.g)));
  const blue = Math.max(0, Math.min(255, Math.round(value.b)));
  return [alpha, red, green, blue].map((part) => part.toString(16).padStart(2, "0")).join("").toUpperCase();
}
function emitFlutter() {
  const dir = path.resolve("../tokens/targets/flutter/lib");
  fs.mkdirSync(dir, { recursive: true });
  const out = ["// GENERATED from packages/tokens/tokens.json (DTCG). Do not edit by hand.", "import 'dart:ui' show Color, Offset;", "import 'package:flutter/animation.dart' show Cubic;", "import 'package:flutter/painting.dart' show BoxShadow;", ""];
  for (const [group, levels] of Object.entries(tokens)) for (const [level, entries] of Object.entries(levels)) {
    const className = "Noctilux" + group[0].toUpperCase() + group.slice(1) + level[0].toUpperCase() + level.slice(1);
    out.push("/// Native Flutter " + group + "." + level + " token values.", "abstract final class " + className + " {");
    for (const [name, token] of Object.entries(entries)) {
      const value = tokenValue(token);
      let expression;
      if (token.$type === "color" && value && typeof value === "object" && value.r !== undefined) expression = "Color(0x" + nativeColorHex(value) + ")";
      else if (token.$type === "dimension" && typeof value === "number") expression = String(value);
      else if (token.$type === "duration" && typeof value === "number") expression = "Duration(milliseconds: " + Math.round(token.$unit === "s" ? value * 1000 : value) + ")";
      else if (token.$type === "easing" && typeof value === "string") {
        const match = /^cubic-bezier\((-?[0-9.]+),\s*(-?[0-9.]+),\s*(-?[0-9.]+),\s*(-?[0-9.]+)\)$/.exec(value);
        if (!match) { note("flutter", group, level + "." + name, "curva easing no compatible con Cubic"); continue; }
        expression = "Cubic(" + match.slice(1).join(", ") + ")";
      } else if (token.$type === "fontFamily" && Array.isArray(value) && value.every((item) => typeof item === "string")) expression = "<String>[" + value.map((item) => JSON.stringify(item)).join(", ") + "]";
      else if (token.$type === "shadow") {
        const sh = resolveShadow(value);
        if (!sh?.color || sh.color.r === undefined) { note("flutter", group, level + "." + name, "sombra sin color RGBA representable"); continue; }
        expression = "BoxShadow(color: Color(0x" + nativeColorHex(sh.color) + "), blurRadius: " + sh.blur + ", spreadRadius: " + sh.spread + ", offset: Offset(" + sh.offsetX + ", " + sh.offsetY + "))";
      } else if (typeof value === "string") expression = JSON.stringify(value);
      else if (typeof value === "number") expression = String(value);
      else { note("flutter", group, level + "." + name, "tipo DTCG no soportado: " + token.$type); continue; }
      out.push("  static const " + name + " = " + expression + ";");
    }
    out.push("}", "");
  }
  fs.writeFileSync(path.join(dir, "noctilux_tokens.dart"), out.join("\n") + "\n");
  fs.writeFileSync(path.resolve("../tokens/targets/flutter/pubspec.yaml"), "name: noctilux_tokens\ndescription: Generated Noctilux design tokens for Flutter.\nversion: 0.1.0\nenvironment:\n  sdk: '>=3.13.0 <4.0.0'\n  flutter: '>=3.50.0'\ndependencies:\n  flutter:\n    sdk: flutter\n  material_ui: ^1.12.0\ndev_dependencies:\n  flutter_test:\n    sdk: flutter\n");
  console.log("✔ Flutter tokens generados con Color, Duration y BoxShadow nativos");
}
function emitBlazor() {
  const dir = path.resolve("../tokens/targets/blazor");
  fs.mkdirSync(dir, { recursive: true });
  const out = ["// GENERATED from packages/tokens/tokens.json (DTCG). Do not edit by hand.", "using System;", "using System.Collections.Generic;", "", "namespace Noctilux.Tokens;", "", "public readonly record struct ShadowToken(string Color, double Blur, double Spread, double OffsetX, double OffsetY, double Opacity);", "public readonly record struct EasingToken(double X1, double Y1, double X2, double Y2);", "", "/// <summary>Canonical Noctilux design tokens for Blazor WebAssembly applications.</summary>", "public static class NoctiluxTokens", "{"];
  for (const [group, levels] of Object.entries(tokens)) for (const [level, entries] of Object.entries(levels)) {
    const values = [];
    for (const [name, token] of Object.entries(entries)) {
      const value = tokenValue(token);
      let expression;
      if (token.$type === "color" && value && typeof value === "object" && value.r !== undefined) expression = JSON.stringify("#" + nativeColorHex(value).slice(2));
      else if (token.$type === "dimension" && typeof value === "number") expression = String(value);
      else if (token.$type === "duration" && typeof value === "number") expression = "TimeSpan.FromMilliseconds(" + (token.$unit === "s" ? value * 1000 : value) + ")";
      else if (token.$type === "easing" && typeof value === "string") {
        const match = /^cubic-bezier\((-?[0-9.]+),\s*(-?[0-9.]+),\s*(-?[0-9.]+),\s*(-?[0-9.]+)\)$/.exec(value);
        if (!match) { note("blazor", group, level + "." + name, "curva easing no compatible con EasingToken"); continue; }
        expression = "new EasingToken(" + match.slice(1).join(", ") + ")";
      } else if (token.$type === "fontFamily" && Array.isArray(value) && value.every((item) => typeof item === "string")) expression = "new[] { " + value.map((item) => JSON.stringify(item)).join(", ") + " }";
      else if (token.$type === "shadow") {
        const s = resolveShadow(value);
        if (!s?.color || s.color.r === undefined) { note("blazor", group, level + "." + name, "sombra sin color RGBA representable"); continue; }
        expression = "new ShadowToken(" + JSON.stringify("#" + nativeColorHex(s.color).slice(2)) + ", " + s.blur + ", " + s.spread + ", " + s.offsetX + ", " + s.offsetY + ", " + s.opacity + ")";
      } else if (typeof value === "string") expression = JSON.stringify(value);
      else if (typeof value === "number") expression = String(value);
      else { note("blazor", group, level + "." + name, "tipo DTCG no soportado: " + token.$type); continue; }
      values.push("        [" + JSON.stringify(name) + "] = " + expression + ",");
    }
    if (values.length) {
      const property = (group + "_" + level).replace(/[^a-zA-Z0-9_]/g, "_");
      out.push("    public static readonly IReadOnlyDictionary<string, object> " + property + " = new Dictionary<string, object>", "    {", ...values, "    };", "");
    }
  }
  out.push("}");
  fs.writeFileSync(path.join(dir, "NoctiluxTokens.cs"), out.join("\n") + "\n");
  fs.writeFileSync(path.join(dir, "Noctilux.Tokens.csproj"), "<Project Sdk=\"Microsoft.NET.Sdk\">\n  <PropertyGroup>\n    <TargetFramework>net8.0</TargetFramework>\n    <Nullable>enable</Nullable>\n    <ImplicitUsings>enable</ImplicitUsings>\n  </PropertyGroup>\n  <ItemGroup>\n    <PackageReference Include=\"Microsoft.AspNetCore.Components\" Version=\"8.0.0\" />\n  </ItemGroup>\n</Project>\n");
  console.log("✔ Blazor-compatible .NET tokens generados");
}

emitCss();
emitTokensJson();
emitTailwind();
emitCompose();
emitFlutter();
emitBlazor();

fs.writeFileSync(REPORT, reportLines.join("\n") + "\n");
console.log(failures === 0 ? "✔ Sin tokens no representables" : `⚠ ${failures} token(es) no representable(s) — revisar packages/core/GENERATION_REPORT.md`);
