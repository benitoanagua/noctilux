import * as React from "react";
import { useEffect, useRef } from "react";

type Cn = (string | false | null | undefined)[];
const cx = (...c: Cn) => c.filter(Boolean).join(" ");

/* ── Button ── */
type ButtonBaseProps = {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success" | "warning";
  size?: "xs" | "sm" | "md" | "lg";
  full?: boolean;
};
type ButtonProps = ButtonBaseProps & (
  | (React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })
  | (React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
);
export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", full, className, href, ...rest } = props;
  const cls = cx("nx-btn", `nx-btn-${variant}`, size !== "md" && `nx-btn-${size}`, full && "nx-btn-full", className);
  return href
    ? <a className={cls} href={href} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)} />
    : <button className={cls} {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)} />;
}

/* ── Badge ── */
const BADGE: Record<string, string> = { neutral: "muted" };
export function Badge({ variant = "neutral", size = "md", className, ...rest }: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "success" | "info" | "error" | "warning" | "muted" | "neutral" | "primary" | "pending"; size?: "md" | "sm" | "xs" | "micro" | "stat";
}) {
  return <span className={cx("nx-badge", `nx-badge-${BADGE[variant] ?? variant}`, size !== "md" && `nx-badge-${size}`, className)} {...rest} />;
}

/* ── Progress (el valor viaja como variable CSS, no como estilo inline) ── */
type ProgressVariant = "default" | "done" | "success" | "sending" | "info" | "failed" | "danger" | "warning";
export function Progress({ value, total = 100, variant = "default", glow, className }: { value: number; total?: number; variant?: ProgressVariant; glow?: boolean; className?: string }) {
  const pct = total > 0 ? Math.max(0, Math.min(100, Math.round((value / total) * 100))) : 0;
  return (
    <div className={cx("nx-progress-bg", className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx("nx-progress-fill", `nx-${variant}`, glow && "nx-glow")} style={{ ["--nx-progress" as any]: `${pct}%` }} />
    </div>
  );
}

/* ── StatCard ── */
type StatTone = "teal" | "error" | "blue" | "purple" | "sky" | "yellow" | "cyan" | "pink" | "indigo";
export function StatCard({ label, value, icon, tone = "teal" }: { label: string; value: React.ReactNode; icon?: React.ReactNode; tone?: StatTone }) {
  return (
    <div className={cx("nx-bc-stat-card", `nx-bento-${tone}`)}>
      {icon && <div className="nx-bento-icon">{icon}</div>}
      <div className="nx-bento-content"><span className="nx-bento-label">{label}</span><span className="nx-bento-value">{value}</span></div>
      <div className="nx-bento-glow-blob" />
    </div>
  );
}

/* ── EmptyState ── */
export function EmptyState({ title, description, icon, children, actions }: { title: string; description?: string; icon?: React.ReactNode; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="nx-empty-state">
      <div className="nx-empty-state-content">
        <h3>{title}</h3>{description && <p>{description}</p>}{children}
        {actions && <div className="nx-empty-state-actions">{actions}</div>}
      </div>
      {icon && <div className="nx-empty-state-icon-decorative">{icon}</div>}
    </div>
  );
}

/* ── Avatar / Toggle ── */
export function Avatar({ children, size = "md", status }: { children?: React.ReactNode; size?: "sm" | "md"; status?: "online" | "busy" | "away" }) {
  return <div className={size === "sm" ? "nx-avatar-sm" : "nx-avatar"}>{children}{status && <span className={cx("nx-status-glow", `nx-${status}`)} />}</div>;
}
export function Toggle({ pressed, onChange, variant = "accent", onLabel = "ON", offLabel = "OFF" }: { pressed: boolean; onChange: (v: boolean) => void; variant?: "accent" | "error"; onLabel?: string; offLabel?: string }) {
  return (
    <button type="button" aria-pressed={pressed} className={cx("nx-toggle", variant === "error" && "nx-toggle-error", pressed && "nx-active")} onClick={() => onChange(!pressed)}>
      <span className="nx-toggle-dot" /><span className="nx-toggle-label">{pressed ? onLabel : offLabel}</span>
    </button>
  );
}

/* ── Modal: nombre accesible, foco contenido, ESC y backdrop ── */
type ModalA11y =
  | { label: string; labelledBy?: never }
  | { label?: never; labelledBy: string };
type ModalProps = ModalA11y & {
  open: boolean;
  onClose: () => void;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  describedBy?: string;
  children: React.ReactNode;
};
export function Modal({ open, onClose, size = "md", children, label, labelledBy, describedBy }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const inerted: Array<[HTMLElement, boolean]> = [];
    body.style.overflow = "hidden";

    // Inertiza los hermanos a lo largo de la ruta hasta body, sin inertizar el diálogo.
    const modalRoot = ref.current?.closest(".nx-modal-root") ?? null;
    let current = modalRoot;
    while (current?.parentElement && current.parentElement !== body) {
      const parent = current.parentElement;
      for (const sibling of Array.from(parent.children)) {
        if (sibling === current || !(sibling instanceof HTMLElement)) continue;
        inerted.push([sibling, sibling.inert]);
        sibling.inert = true;
      }
      current = parent;
    }
    if (current?.parentElement === body) {
      for (const sibling of Array.from(body.children)) {
        if (sibling === current || !(sibling instanceof HTMLElement)) continue;
        inerted.push([sibling, sibling.inert]);
        sibling.inert = true;
      }
    }

    const initial = ref.current?.querySelector<HTMLElement>("[autofocus], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href]");
    (initial ?? ref.current)?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = ref.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) {
        e.preventDefault();
        ref.current?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      for (const [element, wasInert] of inerted) element.inert = wasInert;
      body.style.overflow = previousOverflow;
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="nx-modal-root" role="dialog" aria-modal="true" aria-label={label} aria-labelledby={labelledBy} aria-describedby={describedBy}>
      <div className="nx-modal-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="nx-modal-wrapper" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className={cx("nx-modal-container", `nx-modal-${size}`)} ref={ref} tabIndex={-1}>
          <div className="nx-modal-inner-content">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ── Hook para los comportamientos vanilla (limiter, sortable, toggle, toast) ── */
export function useNoctilux(deps: React.DependencyList = []) {
  useEffect(() => { import("noctilux").then((m) => m.mount()); }, deps);
}
export { cx };

export { ExperienceRenderer, translateExperienceToReact } from "./experience";
