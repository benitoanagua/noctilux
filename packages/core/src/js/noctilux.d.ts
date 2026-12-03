export function mount(root?: ParentNode): void;
export function observe(root?: Element): () => void;
export function open(selector: string): void;
export function close(selector: string): void;
declare const Noctilux: { mount: typeof mount; observe: typeof observe; open: typeof open; close: typeof close };
export default Noctilux;
export interface NxReorderDetail { oldIndex: number; newIndex: number }
declare global {
  interface HTMLElementEventMap { "nx:reorder": CustomEvent<NxReorderDetail>; "nx:toggle": CustomEvent<{ value: boolean }>; "nx:dismiss": CustomEvent<void>; "nx:open": CustomEvent<void>; "nx:close": CustomEvent<void> }
}
