# Noctilux — Design Brief (contrato)

1. **Clases semánticas con prefijo `nx-`**; sin utilidades (`flex`, `p-4`, `mt-6`) dentro de proyectos que adopten el contrato.
2. **Sin estilos inline.** Única excepción: pasar un valor dinámico como variable (`style="--nx-progress: 64%"`).
3. **Tokens, no valores.** Colores solo desde `--nx-*`; transparencias con `rgb(var(--nx-accent-rgb) / .3)`. Nada de `#hex`/`rgba()` fuera de `tokens.css` y `themes/`.
4. **Geometría plana.** Radio estándar `--nx-radius` (12px). Jerarquía con bordes sutiles y glow (`--nx-glow-*`), no con sombras pesadas ni degradados.
5. **Alta densidad.** Listas compactas, metadatos agrupados, filas multinivel.
6. **Jerarquía operativa.** Primario: métricas/estado (display 800) · Secundario: títulos (sans) · Terciario: IDs, REF, timestamps (`--nx-font-mono`, `--nx-text-tech` 10px).
7. **Escala tipográfica** solo `--nx-text-micro|tech|label|sm|body|lg`.
8. **Movimiento** con `--nx-dur-*`/`--nx-ease-*`; `prefers-reduced-motion` ya cableado.
9. **Accesibilidad mínima.** Foco visible (`--nx-focus-ring`), `aria-pressed`/`aria-valuenow`/`role=dialog` en los componentes, focus-trap y ESC en modales; verificar contraste al crear un tema.
10. **Extensión.** Un componente nuevo nace en el proyecto y se promueve al paquete cuando lo usan 2+ proyectos y pasa el lint.
