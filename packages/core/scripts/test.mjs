import { JSDOM } from "jsdom";
import assert from "node:assert/strict";
import fs from "node:fs";
const dom = new JSDOM(`<body class="nx-root">
 <button id="o" data-nx-modal-open="#m">abrir</button>
 <div id="m" class="nx-modal-root nx-hidden"><div class="nx-modal-backdrop"></div><div class="nx-modal-wrapper"><button data-nx-modal-close>x</button></div></div>
 <input id="i" data-nx-limit="5" value="abcdefgh">
 <button id="t" data-nx-toggle aria-pressed="false">t</button>
 <ul id="s" data-nx-sortable><li draggable="true" id="a">a</li><li draggable="true" id="b">b</li></ul>
 <div id="toast" data-nx-toast="20"></div></body>`, { runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window; w.eval(fs.readFileSync("dist/noctilux.iife.js", "utf8"));
const N = w.Noctilux; assert.equal(typeof N.mount, "function"); N.mount();
const $ = (s) => w.document.querySelector(s);
$("#o").click(); assert.ok(!$("#m").classList.contains("nx-hidden"), "modal abre");
$("[data-nx-modal-close]").click(); assert.ok($("#m").classList.contains("nx-hidden"), "modal cierra");
$("#o").click(); $("#m").dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape" }));
assert.ok($("#m").classList.contains("nx-hidden"), "ESC cierra");
assert.equal($(".nx-input-limiter-badge").textContent, "8/5"); assert.ok($(".nx-input-limiter-badge").classList.contains("nx-overlimit"), "limiter excede");
$("#t").click(); assert.equal($("#t").getAttribute("aria-pressed"), "true"); assert.ok($("#t").classList.contains("nx-active"));
let got; $("#s").addEventListener("nx:reorder", (e) => (got = e.detail));
const ev = (type, el) => { const e = new w.Event(type, { bubbles: true, cancelable: true }); e.dataTransfer = { setData() {}, effectAllowed: "" }; el.dispatchEvent(e); };
ev("dragstart", $("#a")); ev("drop", $("#b")); assert.deepEqual(JSON.parse(JSON.stringify(got)), { oldIndex: 0, newIndex: 1 }, "reorder");
await new Promise((r) => setTimeout(r, 60)); assert.equal($("#toast"), null, "toast se autocierra");
N.mount(); N.mount(); assert.equal(w.document.querySelectorAll(".nx-input-limiter-badge").length, 1, "mount idempotente");
const progressCss = fs.readFileSync("src/css/components/progress.css", "utf8");
assert.match(progressCss, /\.nx-progress-fill\s*\{[^}]*background:\s*var\(--nx-color-accent\)/s, "progress default uses accent fill");
console.log("✔ 9 comportamientos OK");
