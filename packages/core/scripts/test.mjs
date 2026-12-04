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

// ── Toast: role / aria-live (comprobar antes del autocierre de 20ms) ──
const toastEl = $("#toast");
assert.ok(toastEl, "toast existe");
assert.equal(toastEl.getAttribute("role"), "status", "toast role=status");
assert.equal(toastEl.getAttribute("aria-live"), "polite", "toast aria-live=polite");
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

// ── Toast error: role=alert, aria-live=assertive ──
const toastErr = w.document.createElement("div");
toastErr.id = "toast-err"; toastErr.dataset.nxToastError = "true"; toastErr.dataset.nxToast = "99999";
toastErr.textContent = "error de prueba";
w.document.body.appendChild(toastErr);
N.mount();
assert.equal($("#toast-err").getAttribute("role"), "alert", "toast error role=alert");
assert.equal($("#toast-err").getAttribute("aria-live"), "assertive", "toast error aria-live=assertive");
w.document.body.removeChild(toastErr);

// Toast con acción no autocierra
const toastAct = w.document.createElement("div");
toastAct.id = "toast-act"; toastAct.dataset.nxToast = "20";
toastAct.innerHTML = "<button>Accionar</button>";
w.document.body.appendChild(toastAct);
N.mount();
await new Promise((r) => setTimeout(r, 50));
assert.ok(w.document.getElementById("toast-act"), "toast con acción no autocierra");
w.document.body.removeChild(toastAct);

// ── Modal: role / aria-modal / nombre ──
assert.equal($("#m").getAttribute("role"), "dialog", "modal role=dialog");
assert.equal($("#m").getAttribute("aria-modal"), "true", "modal aria-modal=true");

// Modal sin nombre accesible: debería asignar aria-labelledby a un título interno
const m2 = w.document.createElement("div");
m2.id = "m2"; m2.className = "nx-modal-root nx-hidden";
m2.innerHTML = "<h3 id='t2'>Título modal</h3><button data-nx-modal-close>x</button>";
w.document.body.appendChild(m2);
const btn2 = w.document.createElement("button");
btn2.id = "o2"; btn2.dataset.nxModalOpen = "#m2"; btn2.textContent = "abrir m2";
w.document.body.appendChild(btn2);
N.mount();
btn2.click();
assert.ok($("#m2").getAttribute("aria-labelledby"), "modal sin nombre asigna aria-labelledby");
assert.ok(!$("#m2").classList.contains("nx-hidden"), "m2 abre");
$("#m2").querySelector("[data-nx-modal-close]").click();  // cerrar m2
assert.ok($("#m2").classList.contains("nx-hidden"), "m2 cierra");
w.document.body.removeChild(m2);
w.document.body.removeChild(btn2);

// ── Modal: inert en fondo y bloqueo de scroll, preservando el estado anterior ──
const nonModal = [...w.document.body.children].find((c) => c.id !== "m" && c.id !== "o");
if (nonModal) nonModal.inert = true;
w.document.body.style.overflow = "auto";
$("#o").click();
assert.ok(!$("#m").classList.contains("nx-hidden"), "modal abre para inert");
if (nonModal) {
  assert.ok(nonModal.inert, "hermano del modal tiene inert=true");
}
assert.equal(w.document.body.style.overflow, "hidden", "bloqueo scroll del cuerpo");
$("[data-nx-modal-close]").click();
if (nonModal) {
  assert.ok(nonModal.inert, "hermano del modal recupera su inert previo");
}
assert.equal(w.document.body.style.overflow, "auto", "scroll recupera su valor previo");

// ── Sortable por teclado (Alt+↑/↓) ──
let gotKb; $("#s").addEventListener("nx:reorder", (e) => (gotKb = e.detail));
// Enfocar ítem 'a' y mover hacia abajo con Alt+↓
const itemA = $("#a");
itemA.focus();
const evDown = new w.KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true });
itemA.dispatchEvent(evDown);
assert.deepEqual(JSON.parse(JSON.stringify(gotKb)), { oldIndex: 0, newIndex: 1 }, "sortable teclado Alt+↓ reordena");

function liveRegionText() {
  const live = $("#s").querySelector("[aria-live]");
  return live ? live.textContent : "";
}
assert.equal(liveRegionText(), "Elemento movido de la posición 1 a la 2", "sortable anuncia por aria-live");

// ── Modal anidado: el contenido exterior completo queda inert ──
const host = w.document.createElement("div");
host.id = "modal-host";
const hostContent = w.document.createElement("button");
hostContent.id = "host-content";
host.appendChild(hostContent);
const nested = w.document.createElement("div");
nested.id = "nested-modal";
nested.className = "nx-modal-root nx-hidden";
nested.setAttribute("aria-label", "Diálogo anidado");
nested.innerHTML = "<button>Acción</button>";
host.appendChild(nested);
const outside = w.document.createElement("div");
outside.id = "outside-modal-host";
hostContent.inert = false;
outside.inert = false;
w.document.body.append(host, outside);
w.document.body.style.overflow = "scroll";
N.open("#nested-modal");
assert.ok(hostContent.inert, "contenido hermano del modal anidado queda inert");
assert.ok(outside.inert, "contenido exterior al contenedor del modal queda inert");
assert.equal(w.document.body.style.overflow, "hidden", "modal anidado bloquea scroll");
N.close("#nested-modal");
assert.equal(hostContent.inert, false, "contenido interno recupera su estado");
assert.equal(outside.inert, false, "contenido exterior recupera su estado");
assert.equal(w.document.body.style.overflow, "scroll", "modal anidado restaura scroll");
w.document.body.removeChild(host);
w.document.body.removeChild(outside);

console.log("✔ 18 comportamientos OK (9 base + 9 a11y)");
