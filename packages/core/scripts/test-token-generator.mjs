import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";

const doc = JSON.parse(fs.readFileSync("../tokens/tokens.json", "utf8"));
const tokens = doc.$designTokens.tokens;
const css = fs.readFileSync("src/css/tokens.css", "utf8");
const cssDeclarations = css.split("@media")[0].match(/^\s*(--nx-[a-z0-9-]+):/gm) ?? [];
const cssNames = cssDeclarations.map((line) => line.trim().split(":")[0]);
assert.equal(new Set(cssNames).size, cssNames.length, "CSS token variables must be unique");

const counts = new Map();
let total = 0;
for (const [group, levels] of Object.entries(tokens)) {
  for (const entries of Object.values(levels)) {
    for (const name of Object.keys(entries)) {
      total += 1;
      const kebab = name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
      const key = group + ":" + kebab;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
}
for (const [group, levels] of Object.entries(tokens)) {
  for (const [level, entries] of Object.entries(levels)) {
    for (const name of Object.keys(entries)) {
      const kebab = name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
      const collision = counts.get(group + ":" + kebab) > 1;
      const namespace = collision && level !== "semantic" ? level + "-" : "";
      assert.ok(cssNames.includes("--nx-" + group + "-" + namespace + kebab), "CSS output contains " + group + "." + level + "." + name);
    }
  }
}

const flat = JSON.parse(fs.readFileSync("dist/tokens.json", "utf8"));
assert.equal(Object.keys(flat).length, total, "JSON output preserves every DTCG token");
assert.equal(new Set(Object.keys(flat)).size, total, "JSON token names are unique");

const require = createRequire(import.meta.url);
const preset = require("../dist/tailwind-preset.cjs");
for (const [section, values] of Object.entries(preset.theme.extend)) {
  for (const value of Object.values(values)) {
    const variable = /^var\((--nx-[a-z0-9-]+)\)$/.exec(value)?.[1];
    assert.ok(variable && cssNames.includes(variable), "Tailwind " + section + " references an emitted CSS token");
  }
}

const flutter = fs.readFileSync("../tokens/targets/flutter/lib/noctilux_tokens.dart", "utf8");
assert.ok(flutter.includes("Color(0x"), "Flutter colors use native Color values");
assert.ok(flutter.includes("Duration(milliseconds:"), "Flutter durations use native Duration values");
assert.ok(flutter.includes("BoxShadow("), "Flutter shadows use native BoxShadow values");
assert.ok(flutter.includes("Cubic("), "Flutter easing tokens use native Cubic curves");
assert.ok(flutter.includes("<String>["), "Flutter font families preserve ordered native string fallbacks");
const blazor = fs.readFileSync("../tokens/targets/blazor/NoctiluxTokens.cs", "utf8");
assert.ok(blazor.includes("IReadOnlyDictionary<string, object>"), "Blazor tokens expose typed dictionaries");
assert.ok(blazor.includes("TimeSpan.FromMilliseconds("), "Blazor durations use native TimeSpan values");
assert.ok(blazor.includes("record struct ShadowToken"), "Blazor shadows have a typed representation");
assert.ok(blazor.includes("new EasingToken("), "Blazor easing tokens have a typed representation");
assert.ok(blazor.includes("new[] {"), "Blazor font families preserve ordered string fallbacks");

const kotlin = fs.readFileSync("../tokens/targets/compose/src/main/kotlin/noctilux/tokens/NoctiluxTokens.kt", "utf8");
for (const level of ["Primitive", "Semantic", "Component"]) {
  assert.ok(kotlin.includes("object " + level + " {"), "Compose output has " + level + " namespace");
}
for (const match of kotlin.matchAll(/object (Primitive|Semantic|Component) \{([\s\S]*?)\n    \}/g)) {
  const names = [...match[2].matchAll(/^\s*val ([A-Za-z_][A-Za-z0-9_]*)/gm)].map((item) => item[1]);
  assert.equal(new Set(names).size, names.length, "Compose " + match[1] + " namespace has unique properties");
}
assert.ok(kotlin.includes("import androidx.compose.ui.graphics.Color as ComposeColor"), "Compose colors use the native Color type");
assert.ok(kotlin.includes("Color(0x"), "Compose colors are emitted as ARGB Color values");
assert.ok(!kotlin.includes("android.graphics.Color"), "Compose output does not leak Android integer colors");
assert.ok(kotlin.includes("data class ShadowSpec"), "Compose shadows have a typed representation");
assert.ok(kotlin.includes("CubicBezierEasing("), "Compose easing tokens are translated to CubicBezierEasing");
assert.ok(kotlin.includes("FontFamily.SansSerif") && kotlin.includes("FontFamily.Monospace"), "Compose font tokens have generic family fallbacks");
for (const name of Object.keys(tokens.shadow.component)) {
  assert.ok(kotlin.includes("val " + name + " = ShadowSpec("), "Compose shadow output includes " + name);
}
for (const name of Object.keys(tokens.font.semantic)) {
  assert.ok(kotlin.includes("val " + name + " = FontFamily."), "Compose font output includes " + name);
}
for (const name of Object.keys(tokens.motion.semantic).filter((key) => tokens.motion.semantic[key].$type === "easing")) {
  assert.ok(kotlin.includes("val " + name + " = CubicBezierEasing("), "Compose easing output includes " + name);
}

console.log("✔ Token generation: " + total + " tokens preserved with collision-free names and native Compose mappings");
