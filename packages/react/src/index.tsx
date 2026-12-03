import * as React from "react";
import { useEffect, useRef } from "react";

type Cn = (string | false | null | undefined)[];
const cx = (...c: Cn) => c.filter(Boolean).join(" ");

/* ── Button ── */
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    variant?: "primary" | "secondary" | "ghost" | "danger" | "success" | "warning";
    size?: "xs" | "sm" | "md" | "lg";
    full?: boolean;
  };
export function Button({ variant = "primary", size = "md", full, className, href, ...rest }: ButtonProps) {
  const cls = cx("nx-btn", `nx-btn-${variant}`, size !== "md" && `nx-btn-${size}`, full && "nx-btn-full", className);
  return href ? <a className={cls} href={href} {...(rest as any)} /> : <button className={cls} {...(rest as any)} />;
}

/* ── Badge ── */
const BADGE: Record<string, string> = { neutral: "muted" };
export function Badge({ variant = "neutral", size = "md", className, ...rest }: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "success" | "info" | "error" | "warning" | "muted" | "neutral" | "primary" | "pending"; size?: "md" | "sm" | "xs" | "micro" | "stat";
}) {
  return <span className={cx("nx-badge", `nx-badge-${BADGE[variant] ?? variant}`, size !== "md" && `nx-badge-${size}`, className)} {...rest} />;
}

/* ── Progress (el valor viaja como variable CSS, no como estilo inline) ── */
export function Progress({ value, total = 100, variant = "default", glow, className }: { value: number; total?: number; variant?: string; glow?: boolean; className?: string }) {
  const pct = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className={cx("nx-progress-bg", className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx("nx-progress-fill", `nx-${variant}`, glow && "nx-glow")} style={{ ["--nx-progress" as any]: `${pct}%` }} />
    </div>
  );
}

/* ── StatCard ── */
export function StatCard({ label, value, icon, tone = "teal" }: { label: string; value: React.ReactNode; icon?: React.ReactNode; tone?: string }) {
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

/* ── Modal: controlado por React; el cierre con ESC/backdrop lo gestiona el componente ── */
export function Modal({ open, onClose, size = "md", children }: { open: boolean; onClose: () => void; size?: "xs" | "sm" | "md" | "lg" | "xl"; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("[autofocus], button, input, select, textarea, [href]")?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="nx-modal-root" role="dialog" aria-modal="true">
      <div className="nx-modal-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="nx-modal-wrapper" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className={cx("nx-modal-container", `nx-modal-${size}`)} ref={ref}><div className="nx-modal-inner-content">{children}</div></div>
      </div>
    </div>
  );
}

/* ── Hook para los comportamientos vanilla (limiter, sortable, toggle, toast) ── */
export function useNoctilux(deps: React.DependencyList = []) {
  useEffect(() => { import("noctilux").then((m) => m.mount()); }, deps);
}
export { cx };
