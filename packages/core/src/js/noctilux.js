/**
 * Noctilux behaviors — JS vanilla, sin dependencias ni framework.
 * Se activan por atributos `data-nx-*` y funcionan con cualquier render (SSR, SPA, LiveView, htmx).
 *
 *   data-nx-modal-open="#id"      abre el modal  (.nx-modal-root)
 *   data-nx-modal-close           dentro de un modal: lo cierra (también ESC y click en backdrop)
 *   data-nx-toast="6000"          autocierra el toast tras N ms (default 6000) y emite `nx:dismiss`
 *   data-nx-limit="24"            en <input>/<textarea>: contador y resaltado de exceso
 *   data-nx-sortable              contenedor con hijos [draggable="true"]; emite `nx:reorder`
 *                                 con detail {oldIndex, newIndex} (CustomEvent, bubbles)
 *   data-nx-toggle                botón con aria-pressed; alterna `.nx-active` y emite `nx:toggle`
 *
 * API: Noctilux.mount(root = document) · Noctilux.observe() (re-monta en cambios del DOM)
 */
const emit = (el, name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
const esc = (s) => { const d = document.createElement("div"); d.textContent = s; return d.innerHTML; };

/* ── Modal ── */
function openModal(modal) {
  modal.classList.remove("nx-hidden");
  modal.dataset.nxOpen = "true";
  modal._nxReturn = document.activeElement;
  const f = modal.querySelector("[autofocus], button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
  if (f) f.focus();
  emit(modal, "nx:open");
}
function closeModal(modal) {
  modal.classList.add("nx-hidden");
  delete modal.dataset.nxOpen;
  if (modal._nxReturn && modal._nxReturn.focus) modal._nxReturn.focus();
  emit(modal, "nx:close");
}
function trapTab(e, modal) {
  if (e.key !== "Tab") return;
  const f = [...modal.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter((x) => !x.disabled);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
let globalBound = false;
function bindGlobal() {
  if (globalBound) return; globalBound = true;
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-nx-modal-open]");
    if (opener) { const m = document.querySelector(opener.dataset.nxModalOpen); if (m) openModal(m); return; }
    const m = e.target.closest(".nx-modal-root[data-nx-open]");
    if (!m) return;
    if (e.target.closest("[data-nx-modal-close]") || e.target.classList.contains("nx-modal-backdrop") || e.target.classList.contains("nx-modal-wrapper")) closeModal(m);
  });
  document.addEventListener("keydown", (e) => {
    const m = document.querySelector(".nx-modal-root[data-nx-open]");
    if (!m) return;
    if (e.key === "Escape") closeModal(m); else trapTab(e, m);
  });
}

/* ── Toast ── */
function mountToast(el) {
  const ms = parseInt(el.dataset.nxToast || "6000", 10);
  el._nxTimer = setTimeout(() => { emit(el, "nx:dismiss"); el.remove(); }, ms);
}

/* ── Limiter ── */
function mountLimit(el) {
  const limit = parseInt(el.dataset.nxLimit || "24", 10);
  let wrap = el.closest(".nx-limiter-container");
  if (!wrap) {
    wrap = document.createElement("div"); wrap.className = "nx-limiter-container";
    el.parentNode.insertBefore(wrap, el); wrap.appendChild(el);
  }
  let mirror = wrap.querySelector(".nx-input-limiter-mirror");
  let badge = wrap.querySelector(".nx-input-limiter-badge");
  if (!mirror) { mirror = document.createElement("div"); mirror.className = "nx-input-limiter-mirror"; wrap.appendChild(mirror); }
  if (!badge) { badge = document.createElement("div"); badge.className = "nx-input-limiter-badge"; wrap.appendChild(badge); }
  el.classList.add("nx-input-with-limiter");
  const update = () => {
    const v = el.value || "";
    mirror.innerHTML = `<span>${esc(v.slice(0, limit))}</span><span class="nx-limit-overflow">${esc(v.slice(limit))}</span>`;
    badge.textContent = `${v.length}/${limit}`;
    badge.classList.toggle("nx-overlimit", v.length > limit);
  };
  el.addEventListener("input", update); update();
}

/* ── Sortable (drag & drop nativo) ── */
function mountSortable(root) {
  let src = null;
  const clear = (t) => t.classList.remove("nx-drag-over", "nx-drop-before", "nx-drop-after");
  root.addEventListener("dragstart", (e) => {
    const t = e.target.closest("[draggable]"); if (!t) return;
    src = t; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", t.id || "");
    t.classList.add("nx-dragging");
  });
  root.addEventListener("dragend", (e) => {
    const t = e.target.closest("[draggable]"); if (t) t.classList.remove("nx-dragging");
    root.querySelectorAll(".nx-drag-over,.nx-drop-before,.nx-drop-after").forEach(clear);
  });
  root.addEventListener("dragover", (e) => {
    e.preventDefault();
    const t = e.target.closest("[draggable]"); if (!t || !src || t === src) return;
    const r = t.getBoundingClientRect(), before = e.clientY < r.top + r.height / 2;
    t.classList.add("nx-drag-over"); t.classList.toggle("nx-drop-before", before); t.classList.toggle("nx-drop-after", !before);
  });
  root.addEventListener("dragleave", (e) => { const t = e.target.closest("[draggable]"); if (t) clear(t); });
  root.addEventListener("drop", (e) => {
    e.preventDefault(); e.stopPropagation();
    const t = e.target.closest("[draggable]"); if (t) clear(t);
    if (t && src && t !== src) {
      const items = [...root.querySelectorAll("[draggable]")];
      const detail = { oldIndex: items.indexOf(src), newIndex: items.indexOf(t) };
      src = null; emit(root, "nx:reorder", detail);
    }
  });
}

/* ── Toggle ── */
function mountToggle(el) {
  el.addEventListener("click", () => {
    const on = el.getAttribute("aria-pressed") !== "true";
    el.setAttribute("aria-pressed", String(on)); el.classList.toggle("nx-active", on);
    emit(el, "nx:toggle", { value: on });
  });
}

const REG = [
  ["[data-nx-toast]", mountToast], ["[data-nx-limit]", mountLimit],
  ["[data-nx-sortable]", mountSortable], ["[data-nx-toggle]", mountToggle],
];
export function mount(root = document) {
  bindGlobal();
  for (const [sel, fn] of REG) {
    root.querySelectorAll(sel).forEach((el) => {
      const done = (el._nxDone ||= new Set());
      if (done.has(fn)) return;
      done.add(fn); fn(el);
    });
  }
}
export function observe(root = document.body) {
  mount(document);
  const mo = new MutationObserver((muts) => { for (const m of muts) m.addedNodes.forEach((n) => n.nodeType === 1 && mount(n.parentNode || document)); });
  mo.observe(root, { childList: true, subtree: true });
  return () => mo.disconnect();
}
export const open = (sel) => { const m = document.querySelector(sel); if (m) openModal(m); };
export const close = (sel) => { const m = document.querySelector(sel); if (m) closeModal(m); };
export default { mount, observe, open, close };
