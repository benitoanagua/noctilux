const requests = [
  { id:"RS-2048", name:"María Fernanda", type:"Alimentos", quantity:"12 cajas", date:"03 dic 2026", description:"Solicitud de apoyo para un comedor comunitario. Documentación recibida y lista para revisión.", status:"Pendiente" },
  { id:"RS-2047", name:"Carlos Méndez", type:"Medicamentos", quantity:"4 paquetes", date:"03 dic 2026", description:"Solicitud prioritaria para un centro de atención vecinal.", status:"En revisión" },
  { id:"RS-2046", name:"Ana Lucía Rojas", type:"Vestimenta", quantity:"25 unidades", date:"02 dic 2026", description:"Solicitud de prendas para una campaña local de invierno.", status:"Pendiente" },
  { id:"RS-2045", name:"Jorge Salvatierra", type:"Alimentos", quantity:"8 cajas", date:"02 dic 2026", description:"Solicitud para distribución en un punto de ayuda barrial.", status:"Aprobada" }
];

let selectedId = null;
let viewState = "ready";

const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
const badgeClass = (status) => status === "Aprobada" ? "nx-badge-success" : status === "En revisión" ? "nx-badge-info" : "nx-badge-warning";

function updateMetrics() {
  $("#metric-pending").textContent = String(requests.filter((item) => item.status === "Pendiente").length).padStart(2, "0");
  $("#metric-approved").textContent = String(requests.filter((item) => item.status === "Aprobada").length).padStart(2, "0");
  $("#metric-review").textContent = selectedId ? "01" : "00";
}

function renderDetail() {
  const item = requests.find((entry) => entry.id === selectedId);
  $("#detail-empty").classList.toggle("nx-hidden", Boolean(item));
  $("#detail-content").classList.toggle("nx-hidden", !item);
  $("#detail-badge").textContent = item ? item.status : "Sin selección";
  $("#detail-badge").className = item ? `nx-badge ${badgeClass(item.status)}` : "nx-badge nx-badge-muted";
  if (!item) return;
  $("#detail-reference").textContent = item.id;
  $("#detail-name").textContent = item.name;
  $("#detail-description").textContent = item.description;
  $("#detail-type").textContent = item.type;
  $("#detail-quantity").textContent = item.quantity;
  $("#detail-date").textContent = item.date;
  $("#approve-trigger").disabled = item.status === "Aprobada";
  $("#detail-hint").textContent = item.status === "Aprobada" ? "Esta solicitud ya fue aprobada en la demostración." : "La aprobación es una acción local de demostración.";
}

function renderRows() {
  const tbody = $("#request-rows");
  const stateBox = $("#queue-state");
  const simulation = viewState;
  const query = $("#search").value.trim().toLocaleLowerCase("es");
  const status = $("#status-filter").value;
  stateBox.classList.add("nx-hidden");
  tbody.innerHTML = "";

  if (simulation === "error") {
    stateBox.textContent = "No fue posible cargar las solicitudes. Cambia el estado de simulación para reintentar.";
    stateBox.classList.remove("nx-hidden");
    $("#result-count").textContent = "Error de carga";
    $("#queue-footer").textContent = "La aplicación controla el reintento";
    return;
  }
  if (simulation === "empty") {
    stateBox.textContent = "No hay solicitudes pendientes. La cola está al día.";
    stateBox.classList.remove("nx-hidden");
    $("#result-count").textContent = "0 solicitudes";
    $("#queue-footer").textContent = "Sin trabajo pendiente";
    return;
  }

  const filtered = requests.filter((item) => {
    const matchesQuery = `${item.id} ${item.name} ${item.type}`.toLocaleLowerCase("es").includes(query);
    return matchesQuery && (status === "all" || item.status === status);
  });

  if (!filtered.length) {
    stateBox.textContent = "No hay coincidencias. Prueba con otro término o filtro.";
    stateBox.classList.remove("nx-hidden");
  } else {
    tbody.innerHTML = filtered.map((item) => `
      <tr class="nx-neon-row">
        <td><span class="nx-demo-ref">${escapeHTML(item.id)}</span></td>
        <td><span class="nx-demo-person">${escapeHTML(item.name)}</span></td>
        <td><span class="nx-badge ${badgeClass(item.status)}">${escapeHTML(item.status)}</span></td>
        <td><button class="nx-demo-row-action" type="button" data-select="${escapeHTML(item.id)}" aria-current="${selectedId === item.id ? "true" : "false"}">Revisar</button></td>
      </tr>`).join("");
  }
  $("#result-count").textContent = `${filtered.length} ${filtered.length === 1 ? "solicitud" : "solicitudes"}`;
  $("#queue-footer").textContent = filtered.length ? "Selecciona un registro para ver su contexto" : "Ajusta la búsqueda o los filtros";
}

function render() {
  renderRows();
  renderDetail();
  updateMetrics();
}

$("#request-rows").addEventListener("click", (event) => {
  const button = event.target.closest("[data-select]");
  if (!button) return;
  selectedId = button.dataset.select;
  render();
  $("#announcement").textContent = `Solicitud ${selectedId} seleccionada`;
});

$("#search").addEventListener("input", renderRows);
$("#status-filter").addEventListener("change", renderRows);
$("#view-state").addEventListener("change", (event) => {
  viewState = event.target.value;
  selectedId = null;
  render();
});

document.querySelectorAll("[data-theme]").forEach((button) => {
  button.addEventListener("click", () => {
    document.documentElement.dataset.nxTheme = button.dataset.theme;
    document.querySelectorAll("[data-theme]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});

$("#approve-trigger").addEventListener("click", () => {
  const item = requests.find((entry) => entry.id === selectedId);
  if (item) $("#approve-description").textContent = `Confirmas la aprobación de ${item.name} (${item.id})?`;
});

$("#approve-confirm").addEventListener("click", () => {
  const item = requests.find((entry) => entry.id === selectedId);
  if (!item || item.status === "Aprobada") return;
  item.status = "Aprobada";
  $("#approve-dialog [data-nx-modal-close]").click();
  render();
  $("#announcement").textContent = `Solicitud ${item.id} aprobada`;
});

document.querySelectorAll("[data-flow]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.dataset.flow;
    document.querySelectorAll("[data-flow]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    document.querySelectorAll("[data-flow-panel]").forEach((panel) => panel.classList.toggle("nx-hidden", panel.id !== (target === "review" ? "review-flow" : "create-flow")));
    if (target === "review") render();
  });
});

$("#new-request-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const nextNumber = Math.max(...requests.map((item) => Number(item.id.split("-")[1]) || 0)) + 1;
  const id = `RS-${nextNumber}`;
  requests.unshift({
    id,
    name: formData.get("name").trim(),
    type: formData.get("type"),
    quantity: `${formData.get("quantity")} unidades`,
    date: "Hoy",
    description: formData.get("description").trim(),
    status: "Pendiente"
  });
  viewState = "ready";
  selectedId = null;
  $("#view-state").value = "ready";
  $("#status-filter").value = "all";
  $("#search").value = "";
  form.reset();
  render();
  $("#create-feedback").textContent = `Solicitud ${id} registrada. Ya está disponible en la cola de revisión.`;
  $("#create-feedback").classList.remove("nx-hidden");
  $("#announcement").textContent = `Solicitud ${id} registrada correctamente`;
});

render();
