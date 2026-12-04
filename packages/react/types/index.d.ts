import * as React from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success" | "warning";
export type ButtonSize = "xs" | "sm" | "md" | "lg";
export type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
} & (
  | (React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })
  | (React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
);

export declare function Button(props: ButtonProps): React.ReactElement;

export type BadgeVariant = "success" | "info" | "error" | "warning" | "muted" | "neutral" | "primary" | "pending";
export type BadgeSize = "md" | "sm" | "xs" | "micro" | "stat";
export declare function Badge(props: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
  size?: BadgeSize;
}): React.ReactElement;

export type ProgressVariant = "default" | "done" | "success" | "sending" | "info" | "failed" | "danger" | "warning";
export declare function Progress(props: {
  value: number;
  total?: number;
  variant?: ProgressVariant;
  glow?: boolean;
  className?: string;
}): React.ReactElement;

export type StatTone = "teal" | "error" | "blue" | "purple" | "sky" | "yellow" | "cyan" | "pink" | "indigo";
export declare function StatCard(props: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  tone?: StatTone;
}): React.ReactElement;

export declare function EmptyState(props: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}): React.ReactElement;

export declare function Avatar(props: {
  children?: React.ReactNode;
  size?: "sm" | "md";
  status?: "online" | "busy" | "away";
}): React.ReactElement;

export declare function Toggle(props: {
  pressed: boolean;
  onChange: (value: boolean) => void;
  variant?: "accent" | "error";
  onLabel?: string;
  offLabel?: string;
}): React.ReactElement;

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  describedBy?: string;
  children: React.ReactNode;
} & (
  | { label: string; labelledBy?: never }
  | { label?: never; labelledBy: string }
);
export declare function Modal(props: ModalProps): React.ReactElement;

export declare function useNoctilux(deps?: React.DependencyList): void;
export declare const cx: (...classes: (string | false | null | undefined)[]) => string;
