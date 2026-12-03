// Hooks LiveView mínimos sobre los comportamientos vanilla de Noctilux.
// Uso: import Noctilux from "noctilux"; import {NoctiluxHooks} from "../../deps/noctilux/assets/js/hooks"
//      new LiveSocket("/live", Socket, {hooks: {...NoctiluxHooks(Noctilux)}})
export const NoctiluxHooks = (Noctilux) => ({
  // Re-monta data-nx-* tras cada parche del DOM. Ponlo en el contenedor raíz de la vista.
  Noctilux: { mounted() { Noctilux.mount(this.el) }, updated() { Noctilux.mount(this.el) } },
  // Lista ordenable: reenvía `nx:reorder` al servidor. data-reorder-event="mi_evento" (default "reorder").
  NxSortable: {
    mounted() {
      Noctilux.mount(this.el)
      this.el.addEventListener("nx:reorder", (e) =>
        this.pushEvent(this.el.dataset.reorderEvent || "reorder", {old_index: e.detail.oldIndex, new_index: e.detail.newIndex}))
    },
    updated() { Noctilux.mount(this.el) },
  },
  // Cierra el flash en el servidor al expirar el toast.
  NxFlash: {
    mounted() {
      Noctilux.mount(this.el)
      this.el.addEventListener("nx:dismiss", () => this.pushEvent("lv:clear-flash", {key: this.el.dataset.kind}))
    },
  },
})
