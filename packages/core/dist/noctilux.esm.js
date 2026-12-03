// src/js/noctilux.js
var emit = (el, name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
var esc = (s) => {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
};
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
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}
var globalBound = false;
function bindGlobal() {
  if (globalBound) return;
  globalBound = true;
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-nx-modal-open]");
    if (opener) {
      const m2 = document.querySelector(opener.dataset.nxModalOpen);
      if (m2) openModal(m2);
      return;
    }
    const m = e.target.closest(".nx-modal-root[data-nx-open]");
    if (!m) return;
    if (e.target.closest("[data-nx-modal-close]") || e.target.classList.contains("nx-modal-backdrop") || e.target.classList.contains("nx-modal-wrapper")) closeModal(m);
  });
  document.addEventListener("keydown", (e) => {
    const m = document.querySelector(".nx-modal-root[data-nx-open]");
    if (!m) return;
    if (e.key === "Escape") closeModal(m);
    else trapTab(e, m);
  });
}
function mountToast(el) {
  const ms = parseInt(el.dataset.nxToast || "6000", 10);
  el._nxTimer = setTimeout(() => {
    emit(el, "nx:dismiss");
    el.remove();
  }, ms);
}
function mountLimit(el) {
  const limit = parseInt(el.dataset.nxLimit || "24", 10);
  let wrap = el.closest(".nx-limiter-container");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.className = "nx-limiter-container";
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
  }
  let mirror = wrap.querySelector(".nx-input-limiter-mirror");
  let badge = wrap.querySelector(".nx-input-limiter-badge");
  if (!mirror) {
    mirror = document.createElement("div");
    mirror.className = "nx-input-limiter-mirror";
    wrap.appendChild(mirror);
  }
  if (!badge) {
    badge = document.createElement("div");
    badge.className = "nx-input-limiter-badge";
    wrap.appendChild(badge);
  }
  el.classList.add("nx-input-with-limiter");
  const update = () => {
    const v = el.value || "";
    mirror.innerHTML = `<span>${esc(v.slice(0, limit))}</span><span class="nx-limit-overflow">${esc(v.slice(limit))}</span>`;
    badge.textContent = `${v.length}/${limit}`;
    badge.classList.toggle("nx-overlimit", v.length > limit);
  };
  el.addEventListener("input", update);
  update();
}
function mountSortable(root) {
  let src = null;
  const clear = (t) => t.classList.remove("nx-drag-over", "nx-drop-before", "nx-drop-after");
  root.addEventListener("dragstart", (e) => {
    const t = e.target.closest("[draggable]");
    if (!t) return;
    src = t;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", t.id || "");
    t.classList.add("nx-dragging");
  });
  root.addEventListener("dragend", (e) => {
    const t = e.target.closest("[draggable]");
    if (t) t.classList.remove("nx-dragging");
    root.querySelectorAll(".nx-drag-over,.nx-drop-before,.nx-drop-after").forEach(clear);
  });
  root.addEventListener("dragover", (e) => {
    e.preventDefault();
    const t = e.target.closest("[draggable]");
    if (!t || !src || t === src) return;
    const r = t.getBoundingClientRect(), before = e.clientY < r.top + r.height / 2;
    t.classList.add("nx-drag-over");
    t.classList.toggle("nx-drop-before", before);
    t.classList.toggle("nx-drop-after", !before);
  });
  root.addEventListener("dragleave", (e) => {
    const t = e.target.closest("[draggable]");
    if (t) clear(t);
  });
  root.addEventListener("drop", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const t = e.target.closest("[draggable]");
    if (t) clear(t);
    if (t && src && t !== src) {
      const items = [...root.querySelectorAll("[draggable]")];
      const detail = { oldIndex: items.indexOf(src), newIndex: items.indexOf(t) };
      src = null;
      emit(root, "nx:reorder", detail);
    }
  });
}
function mountToggle(el) {
  el.addEventListener("click", () => {
    const on = el.getAttribute("aria-pressed") !== "true";
    el.setAttribute("aria-pressed", String(on));
    el.classList.toggle("nx-active", on);
    emit(el, "nx:toggle", { value: on });
  });
}
var REG = [
  ["[data-nx-toast]", mountToast],
  ["[data-nx-limit]", mountLimit],
  ["[data-nx-sortable]", mountSortable],
  ["[data-nx-toggle]", mountToggle]
];
function mount(root = document) {
  bindGlobal();
  for (const [sel, fn] of REG) {
    root.querySelectorAll(sel).forEach((el) => {
      const done = el._nxDone ||= /* @__PURE__ */ new Set();
      if (done.has(fn)) return;
      done.add(fn);
      fn(el);
    });
  }
}
function observe(root = document.body) {
  mount(document);
  const mo = new MutationObserver((muts) => {
    for (const m of muts) m.addedNodes.forEach((n) => n.nodeType === 1 && mount(n.parentNode || document));
  });
  mo.observe(root, { childList: true, subtree: true });
  return () => mo.disconnect();
}
var open = (sel) => {
  const m = document.querySelector(sel);
  if (m) openModal(m);
};
var close = (sel) => {
  const m = document.querySelector(sel);
  if (m) closeModal(m);
};
var noctilux_default = { mount, observe, open, close };
export {
  close,
  noctilux_default as default,
  mount,
  observe,
  open
};
