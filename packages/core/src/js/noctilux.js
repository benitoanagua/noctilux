/**
 * Noctilux behaviors — JS vanilla, sin dependencias ni framework.
 * Se activan por atributos `data-nx-*` y funcionan con cualquier render (SSR, SPA, LiveView, htmx).
 *
 *   data-nx-modal-open="#id"      abre el modal  (.nx-modal-root)
 *   data-nx-modal-close           dentro de un modal: lo cierra (también ESC y click en backdrop)
 *   data-nx-toast="6000"          autocierra el toast tras N ms (default 6000) y emite `nx:dismiss`
 *   data-nx-toast-error="true"    toast de error: role="alert", aria-live="assertive"
 *   data-nx-limit="24"            en <input>/<textarea>: contador y resaltado de exceso
 *   data-nx-sortable              contenedor con hijos [draggable="true"]; emite `nx:reorder`
 *                                 con detail {oldIndex, newIndex} (CustomEvent, bubbles).
 *                                 Teclado: Alt+↑/↓ sobre el ítem enfocado lo reordena.
 *   data-nx-toggle                botón con aria-pressed; alterna `.nx-active` y emite `nx:toggle`
 *
 * Accesibilidad:
 *   - Toast: role="status" + aria-live="polite" (error: role="alert" + aria-live="assertive");
 *             pausa el temporizador en hover/foco; no autocierra si tiene acción (botón/enlace).
 *   - Modal: role="dialog" + aria-modal="true" + nombre accesible requerido;
 *             inert en el resto del contenido, bloquea scroll del cuerpo, restaura foco al cerrar.
 *   - Sortable: anuncia el reorden mediante región aria-live.
 *
 * API: Noctilux.mount(root = document) · Noctilux.observe() (re-monta en cambios del DOM)
 */
const emit = (el, name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
const esc = (s) => { const d = document.createElement("div"); d.textContent = s; return d.innerHTML; };



/* ── Modal ── */
function openModal(modal) {
  if (modal.dataset.nxOpen === "true") return;
  // Requiere nombre accesible: aria-label, aria-labelledby o título interno
  if (!modal.getAttribute("aria-label") && !modal.getAttribute("aria-labelledby")) {
    const title = modal.querySelector("h1,h2,h3,h4,[role='heading']");
    if (title) {
      if (!title.id) title.id = "nx-modal-title-" + Math.random().toString(36).slice(2);
      modal.setAttribute("aria-labelledby", title.id);
    }
  }
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");

  modal.classList.remove("nx-hidden");
  modal.dataset.nxOpen = "true";
  modal._nxReturn = document.activeElement;
  modal._nxBodyOverflow = document.body.style.overflow;
  modal._nxInerted = [];

  // Inertiza todos los hermanos a lo largo de la ruta del modal hasta body.
  let current = modal;
  while (current.parentElement && current.parentElement !== document.body) {
    const parent = current.parentElement;
    for (const child of parent.children) {
      if (child === current) continue;
      modal._nxInerted.push([child, child.inert]);
      child.inert = true;
    }
    current = parent;
  }
  if (current.parentElement === document.body) {
    for (const child of document.body.children) {
      if (child === current) continue;
      modal._nxInerted.push([child, child.inert]);
      child.inert = true;
    }
  }
  document.body.style.overflow = "hidden";

  const f = modal.querySelector("[autofocus], button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
  if (f) f.focus();
  emit(modal, "nx:open");
}
function closeModal(modal) {
  modal.classList.add("nx-hidden");
  delete modal.dataset.nxOpen;

  // Restaurar el estado anterior de inert y el scroll, sin borrar estados preexistentes.
  for (const [child, wasInert] of modal._nxInerted || []) child.inert = wasInert;
  modal._nxInerted = [];
  document.body.style.overflow = modal._nxBodyOverflow || "";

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
  // Accesibilidad: role y aria-live
  const isError = el.dataset.nxToastError === "true";
  if (!el.getAttribute("role")) el.setAttribute("role", isError ? "alert" : "status");
  if (!el.getAttribute("aria-live")) el.setAttribute("aria-live", isError ? "assertive" : "polite");

  const ms = parseInt(el.dataset.nxToast || "6000", 10);
  // No autocerrar si tiene una acción (botón o enlace dentro)
  const hasAction = el.querySelector("button, [href]") !== null;
  let timer = null;
  if (!hasAction) {
    timer = setTimeout(() => { emit(el, "nx:dismiss"); el.remove(); }, ms);
    el._nxTimer = timer;
  }

  // Pausa el temporizador en hover/foco, lo reanuda al salir
  const pause = () => { if (timer) { clearTimeout(timer); timer = null; } };
  const resume = () => { if (!hasAction && !timer) { timer = setTimeout(() => { emit(el, "nx:dismiss"); el.remove(); }, ms); el._nxTimer = timer; } };
  el.addEventListener("mouseenter", pause);
  el.addEventListener("focusin", pause);
  el.addEventListener("mouseleave", resume);
  el.addEventListener("focusout", resume);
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

/* ── Sortable (drag & drop nativo + teclado Alt+↑/↓) ── */
function mountSortable(root) {
  let src = null;
  const clear = (t) => t.classList.remove("nx-drag-over", "nx-drop-before", "nx-drop-after");

  // Región aria-live para anunciar reordenes
  let live = root.querySelector("[aria-live]");
  if (!live) {
    live = document.createElement("div");
    live.setAttribute("aria-live", "polite");
    live.setAttribute("aria-atomic", "true");
    live.style.cssText = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0";
    root.appendChild(live);
  }
  const announce = (msg) => { live.textContent = msg; };

  // Hacer focables los ítems arrastrables
  root.querySelectorAll("[draggable='true']").forEach((t) => {
    if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "0");
  });

  const emitReorder = (fromEl, toEl) => {
    const items = [...root.querySelectorAll("[draggable='true']")];
    const detail = { oldIndex: items.indexOf(fromEl), newIndex: items.indexOf(toEl) };
    emit(root, "nx:reorder", detail);
    announce(`Elemento movido de la posición ${detail.oldIndex + 1} a la ${detail.newIndex + 1}`);
  };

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
      emitReorder(src, t);
      src = null;
    }
  });

  // Teclado: Alt+↑ mueve el ítem foco hacia arriba, Alt+↓ hacia abajo
  root.addEventListener("keydown", (e) => {
    if (!e.altKey || !(e.key === "ArrowUp" || e.key === "ArrowDown")) return;
    const item = e.target.closest("[draggable='true']");
    if (!item) return;
    e.preventDefault();
    const items = [...root.querySelectorAll("[draggable='true']")];
    const idx = items.indexOf(item);
    if (e.key === "ArrowUp" && idx > 0) {
      const fromIdx = idx;
      const toIdx = idx - 1;
      root.insertBefore(item, items[toIdx]);
      emit(root, "nx:reorder", { oldIndex: fromIdx, newIndex: toIdx });
      announce(`Elemento movido de la posición ${fromIdx + 1} a la ${toIdx + 1}`);
      item.focus();
    } else if (e.key === "ArrowDown" && idx < items.length - 1) {
      const fromIdx = idx;
      const toIdx = idx + 1;
      root.insertBefore(item, items[toIdx + 1] || null);
      emit(root, "nx:reorder", { oldIndex: fromIdx, newIndex: toIdx });
      announce(`Elemento movido de la posición ${fromIdx + 1} a la ${toIdx + 1}`);
      item.focus();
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
