import assert from "node:assert/strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import React, { act } from "react";

const conformance = JSON.parse(fs.readFileSync("../../tests/conformance/renderer-contract.json", "utf8"));

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost",
  pretendToBeVisual: true
});
for (const key of ["window", "document", "navigator", "HTMLElement", "MouseEvent", "KeyboardEvent"]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    value: key === "window" ? dom.window : key === "document" ? dom.window.document :
      key === "navigator" ? dom.window.navigator : dom.window[key]
  });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");

const output = ".tmp/noctilux-react-adapter-test.mjs";
fs.mkdirSync(".tmp", { recursive: true });
await build({
  entryPoints: ["../react/src/index.tsx"],
  outfile: output,
  bundle: true,
  format: "esm",
  platform: "node",
  jsx: "automatic",
  external: ["react", "noctilux"]
});
const { Button, Badge, Toggle, Progress, StatCard, EmptyState, Avatar, Modal, ExperienceRenderer, translateExperienceToReact } = await import(pathToFileURL(process.cwd() + "/" + output).href);
const reactEsmPath = process.cwd() + "/../react/dist/index.js";
const reactCjsPath = process.cwd() + "/../react/dist/index.cjs";
const reactTypesPath = process.cwd() + "/../react/dist/index.d.ts";
assert.ok(fs.existsSync(reactEsmPath), "React package includes a compiled ESM entrypoint");
assert.ok(fs.existsSync(reactCjsPath), "React package includes a compiled CommonJS entrypoint");
assert.ok(fs.existsSync(reactTypesPath), "React package includes TypeScript declarations");
const coreCss = fs.readFileSync("dist/noctilux.css", "utf8");
assert.ok(coreCss.includes("nx-experience-region") && coreCss.includes("data-nx-layout"), "Core CSS includes Experience Artifact layout primitives");
assert.ok(coreCss.includes("data-nx-responsive"), "Core CSS includes Experience Artifact responsive primitives");
const reactManifest = JSON.parse(fs.readFileSync("../react/package.json", "utf8"));
assert.equal(reactManifest.main, "./dist/index.cjs", "React package main points to CommonJS output");
assert.equal(reactManifest.module, "./dist/index.js", "React package module points to ESM output");
assert.equal(reactManifest.types, "./dist/index.d.ts", "React package types point to declarations");
assert.equal(reactManifest.scripts.prepack, "npm run build --prefix ../core", "React package builds before packing");
assert.equal(reactManifest.peerDependenciesMeta["@types/react"].optional, true, "React type definitions remain an optional peer dependency");
const packed = spawnSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
  cwd: process.cwd() + "/../react",
  encoding: "utf8"
});
assert.equal(packed.status, 0, packed.stderr || "React package dry-run pack succeeds");
const packedFiles = JSON.parse(packed.stdout)[0].files.map((file) => file.path);
for (const file of ["dist/index.js", "dist/index.cjs", "dist/index.d.ts"]) {
  assert.ok(packedFiles.includes(file), "React package archive includes " + file);
}

const reactNodeModules = process.cwd() + "/../react/node_modules";
let linkedReactDependencies = false;
if (!fs.existsSync(reactNodeModules)) {
  fs.symlinkSync(process.cwd() + "/node_modules", reactNodeModules, "junction");
  linkedReactDependencies = true;
}
const noctiluxPackageLink = process.cwd() + "/node_modules/noctilux";
let linkedNoctiluxPackage = false;
if (!fs.existsSync(noctiluxPackageLink)) {
  fs.symlinkSync(process.cwd(), noctiluxPackageLink, "junction");
  linkedNoctiluxPackage = true;
}
const packagedEsm = await import(pathToFileURL(reactEsmPath).href);
assert.equal(typeof packagedEsm.Modal, "function", "React ESM package exports Modal");
const require = createRequire(import.meta.url);
const packagedCjs = require(reactCjsPath);
assert.equal(typeof packagedCjs.Modal, "function", "React CommonJS package exports Modal");
const mount = document.createElement("div");
document.body.append(mount);
const root = createRoot(mount);
const render = (node) => act(() => root.render(node));

try {
  render(React.createElement(Button, { variant: "primary", size: "lg", onClick: () => {} }, "Save"));
  const button = mount.querySelector("button.nx-btn-primary");
  assert.ok(button, "Button emits the primary button primitive");
  assert.ok(button.classList.contains(conformance.components.button.base_class));
  assert.ok(button.classList.contains(conformance.components.button.primary_class));
  assert.ok(button.classList.contains("nx-btn-lg"), "Button applies the requested size");
  assert.equal(button.textContent, "Save");

  render(React.createElement(Badge, { variant: "neutral" }, "Pending"));
  assert.ok(mount.querySelector(`.${conformance.components.badge.base_class}.${conformance.components.badge.neutral_class.replace("nx-badge-", "nx-badge-")}`), "Badge maps neutral to the shared muted visual token");

  render(React.createElement(Avatar, { size: "sm", status: "away" }, "A"));
  assert.ok(mount.querySelector(".nx-avatar-sm .nx-away"), "Avatar exposes its size and status");

  render(React.createElement(StatCard, { label: "Open", value: "12", tone: "blue" }));
  assert.ok(mount.querySelector(".nx-bc-stat-card.nx-bento-blue"), "StatCard emits a supported tone");

  render(React.createElement(EmptyState, { title: "No results", description: "Try another filter" }));
  assert.equal(mount.querySelector(".nx-empty-state h3").textContent, "No results");
  assert.equal(mount.querySelector(".nx-empty-state p").textContent, "Try another filter");

  let toggleValue = null;
  render(React.createElement(Toggle, { pressed: false, onChange: (value) => { toggleValue = value; } }));
  mount.querySelector(".nx-toggle").dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  assert.equal(toggleValue, true, "Toggle reports the next pressed state");

  render(React.createElement(Progress, { value: 150, total: 100 }));
  const progress = mount.querySelector('[role="progressbar"]');
  assert.equal(progress.getAttribute("role"), conformance.components.progress.role);
  assert.equal(progress.getAttribute("aria-valuemin"), String(conformance.components.progress.minimum));
  assert.equal(progress.getAttribute("aria-valuemax"), String(conformance.components.progress.maximum));
  assert.equal(progress.getAttribute("aria-valuenow"), "100", "Progress clamps values above total");
  assert.equal(mount.querySelector(".nx-progress-fill").style.getPropertyValue("--nx-progress"), "100%");

  const trigger = document.createElement("button");
  trigger.textContent = "Open dialog";
  document.body.insertBefore(trigger, mount);
  trigger.inert = false;
  trigger.focus();
  document.body.style.overflow = "auto";
  let closeCount = 0;
  const modal = (open) => React.createElement(Modal, {
    open,
    label: "Confirm action",
    onClose: () => { closeCount += 1; }
  }, React.createElement("button", { id: "first-action" }, "First"),
  React.createElement("button", { id: "last-action" }, "Last"));

  render(modal(true));
  const dialog = mount.querySelector('[role="dialog"]');
  assert.equal(dialog.getAttribute("role"), conformance.components.modal.role);
  assert.equal(dialog.getAttribute("aria-label"), "Confirm action", "Modal exposes its accessible name");
  assert.equal(dialog.getAttribute("aria-modal"), conformance.components.modal.aria_modal);
  assert.equal(document.body.style.overflow, "hidden", "Modal locks background scrolling");
  assert.equal(trigger.inert, true, "Modal makes content outside the dialog inert");
  const first = mount.querySelector("#first-action");
  const last = mount.querySelector("#last-action");
  assert.equal(document.activeElement, first, "Modal moves focus to the first action");

  last.focus();
  document.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
  assert.equal(document.activeElement, first, "Tab wraps from the last to the first action");

  first.focus();
  document.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }));
  assert.equal(document.activeElement, last, "Shift+Tab wraps from the first to the last action");

  document.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(closeCount, 1, "Escape requests modal close");
  render(modal(false));
  assert.equal(document.activeElement, trigger, "Closing Modal restores the previously focused element");
  assert.equal(trigger.inert, false, "Closing Modal restores the previous inert state");
  assert.equal(document.body.style.overflow, "auto", "Closing Modal restores the previous body overflow value");

  render(modal(true));
  mount.querySelector(".nx-modal-backdrop").dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  assert.equal(closeCount, 2, "Backdrop click requests modal close");


  const sharedContract = JSON.parse(fs.readFileSync("../../tests/conformance/experience-renderer.json", "utf8"));
  let sharedAction = null;
  const sharedProps = {
    artifact: sharedContract.artifact,
    flowId: "catalog-flow",
    currentStateId: "browsing",
    collections: sharedContract.collections,
    onAction: (event) => { sharedAction = event; }
  };
  const sharedTranslation = translateExperienceToReact(sharedProps);
  assert.equal(sharedTranslation.valid, true, "shared conformance artifact is valid for React");
  render(React.createElement(ExperienceRenderer, sharedProps));
  assert.ok(mount.querySelector('[data-nx-surface="catalog-surface"]'), "React materializes the shared surface");
  assert.equal(mount.querySelector('[data-nx-collection="items"]').textContent, "Desk lamp <script>alert(1)</script>View item");
  assert.equal(mount.querySelector("script"), null, "untrusted collection text is not parsed as executable markup");
  mount.querySelector('[data-nx-action="view-item"]').dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  assert.equal(sharedAction.actionId, "view-item");
  assert.equal(sharedAction.transition.next_state_id, "viewing");

  const experience = JSON.parse(fs.readFileSync("../../examples/experience/product-management.json", "utf8"));
  const projectConventions = JSON.parse(fs.readFileSync("../../examples/project/noctilux.conventions.json", "utf8"));
  let actionEvent = null;
  let fieldChange = null;
  const rendererProps = {
    artifact: experience,
    flowId: "inspect-product",
    currentStateId: "browsing",
    projectConventions,
    collections: {
      "product-results": [{ "product-name": "Desk lamp" }]
    },
    fieldValues: { "product-search": "desk" },
    onAction: (event) => { actionEvent = event; },
    onFieldChange: (fieldId, value) => { fieldChange = { fieldId, value }; }
  };
  const translated = translateExperienceToReact(rendererProps);
  assert.equal(translated.valid, true, "valid Experience Artifact translates to React");
  assert.deepEqual(translated.diagnostics, [], "supported example produces no translation diagnostics");

  render(React.createElement(ExperienceRenderer, rendererProps));
  const experienceRoot = mount.querySelector('[data-nx-experience="product-management"]');
  assert.ok(experienceRoot, "renderer exposes the artifact identity");
  assert.equal(experienceRoot.getAttribute("data-nx-flow"), "inspect-product");
  assert.equal(experienceRoot.getAttribute("data-nx-state"), "browsing");
  const productSurface = mount.querySelector('[data-nx-surface="product-list"]');
  assert.ok(productSurface, "renderer materializes the surface presented by the current state");
  assert.equal(productSurface.getAttribute("data-nx-presentation-state"), "products-ready");
  assert.equal(productSurface.getAttribute("data-nx-density"), "comfortable");
  assert.equal(productSurface.getAttribute("data-nx-emphasis"), "secondary");
  assert.equal(mount.querySelector('[data-nx-collection="product-results"] li').textContent, "Desk lampView product");
  assert.equal(mount.querySelector('[data-nx-action="retry-products"]'), null, "actions unavailable from the current state are not rendered");
  const searchInput = mount.querySelector('input[name="product-search"]');
  assert.equal(searchInput.value, "desk");
  act(() => {
    const setNativeValue = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set;
    setNativeValue.call(searchInput, "desk lamp");
    searchInput.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  });
  assert.deepEqual(fieldChange, { fieldId: "product-search", value: "desk lamp" }, "field changes are delegated to the application");
  mount.querySelector('[data-nx-action="open-product"]').dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  assert.equal(actionEvent.actionId, "open-product");
  assert.equal(actionEvent.transition.next_state_id, "viewing-product");
  assert.equal(actionEvent.item["product-name"], "Desk lamp", "collection action carries its item context");

  render(React.createElement(ExperienceRenderer, {
    ...rendererProps,
    currentStateId: "load-failed",
    collections: {}
  }));
  assert.ok(mount.querySelector('[data-nx-action="retry-products"]'), "renderer exposes the action available in the error state");
  assert.equal(mount.querySelector('[data-nx-action="open-product"]'), null);

  const withMedia = JSON.parse(JSON.stringify(experience));
  withMedia.surfaces[0].regions[1].elements.push({
    id: "product-preview",
    kind: "media",
    media: { purpose: "preview", alternative_text: "Product preview" }
  });
  const mediaTranslation = translateExperienceToReact({
    ...rendererProps,
    artifact: withMedia,
    mediaSources: {}
  });
  assert.equal(mediaTranslation.valid, true);
  assert.ok(mediaTranslation.diagnostics.some((item) => item.code === "MEDIA_SOURCE_MISSING"));
  render(React.createElement(ExperienceRenderer, {
    ...rendererProps,
    artifact: withMedia,
    mediaSources: {}
  }));
  assert.ok(mount.querySelector('[data-nx-unresolved="media-source"]'), "missing media is represented explicitly, not silently dropped");

  const invalidCollection = translateExperienceToReact({
    ...rendererProps,
    collections: { "product-results": [null] }
  });
  assert.ok(invalidCollection.diagnostics.some((item) => item.code === "COLLECTION_ITEM_INVALID"));

  const unsupportedLayout = JSON.parse(JSON.stringify(experience));
  unsupportedLayout.surfaces[0].role = "dialog";
  unsupportedLayout.surfaces[0].regions[1].layout = { mode: "overlay", responsive: "collapse-secondary" };
  const unsupportedTranslation = translateExperienceToReact({
    ...rendererProps,
    artifact: unsupportedLayout
  });
  assert.ok(unsupportedTranslation.diagnostics.some((item) => item.code === "SURFACE_INTERACTION_UNSUPPORTED"));
  assert.ok(unsupportedTranslation.diagnostics.some((item) => item.code === "LAYOUT_MODE_UNSUPPORTED"));
  assert.ok(unsupportedTranslation.diagnostics.some((item) => item.code === "RESPONSIVE_RULE_UNSUPPORTED"));

  const invalidTranslation = translateExperienceToReact({
    ...rendererProps,
    artifact: { id: "invalid" }
  });
  assert.equal(invalidTranslation.valid, false);
  render(React.createElement(ExperienceRenderer, { ...rendererProps, artifact: { id: "invalid" } }));
  assert.ok(mount.querySelector(".nx-experience-error[role='alert']"), "invalid artifacts render an accessible error");

  console.log("✔ React adapter integration tests OK");
} finally {
  act(() => root.unmount());
  dom.window.close();
  fs.rmSync(".tmp", { recursive: true, force: true });
  if (linkedReactDependencies) fs.rmSync(reactNodeModules, { recursive: true, force: true });
  if (linkedNoctiluxPackage) fs.rmSync(noctiluxPackageLink, { recursive: true, force: true });
}
