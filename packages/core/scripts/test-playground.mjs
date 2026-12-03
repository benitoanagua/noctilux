import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM } from "jsdom";

const html = fs.readFileSync("../../examples/html/index.html", "utf8");
const js = fs.readFileSync("../../examples/html/composition.js", "utf8");
const dom = new JSDOM(html, { runScripts: "outside-only", pretendToBeVisual: true });
const { document, Event } = dom.window;
dom.window.eval(js);
const $ = (selector) => document.querySelector(selector);

assert.equal($("#request-rows").querySelectorAll("tr").length, 4, "cola inicial");
$('[data-flow="create"]').click();
assert.ok(!$("#create-flow").classList.contains("nx-hidden"), "el flujo de alta se muestra");
assert.ok($("#review-flow").classList.contains("nx-hidden"), "el flujo de revisión se oculta");

$("#new-name").value = "Persona de prueba";
$("#new-type").value = "Alimentos";
$("#new-quantity").value = "6";
$("#new-description").value = "Solicitud creada desde la prueba automatizada";
$("#new-request-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

assert.match($("#create-feedback").textContent, /registrada/);
assert.equal($("#metric-pending").textContent, "03", "la métrica pendiente se actualiza");
$('[data-flow="review"]').click();
assert.equal($("#request-rows").querySelectorAll("tr").length, 5, "la nueva solicitud aparece en la cola");
assert.match($("#request-rows").textContent, /Persona de prueba/);
assert.match($("#request-rows").textContent, /RS-2049/);
console.log("✔ Flujo de alta del playground OK");
