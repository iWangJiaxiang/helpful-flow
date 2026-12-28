import type { CSSProperties, ReactElement, ReactNode } from "react";
import type { FlowAppearance, flowSymbols, flowTones } from "./appearance.js";

export type FlowSymbol = (typeof flowSymbols)[number];
export type FlowTone = (typeof flowTones)[number];

export interface FlowNode<Data = unknown> {
  id: string;
  label: string;
  description?: string;
  keywords?: readonly string[];
  icon?: ReactNode;
  symbol?: FlowSymbol;
  tone?: FlowTone;
  /** Omit href to handle the action entirely in onSelect. */
  href?: string;
  target?: "_blank" | "_self";
  hidden?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  status?: "done" | "warning";
  data?: Data;
}

export interface FlowEdge {
  source: string;
  /** Use the source ID again for a self-loop. */
  target: string;
  label?: string;
  dashed?: boolean;
}

export type FlowLayout = "auto" | "wrap" | "horizontal" | "vertical" | "list";
export type FlowTheme = "light" | "dark" | "system";
export type EdgeStyle = "curve" | "step" | "straight";

export interface FlowLabels {
  trigger: string;
  search: string;
  clear: string;
  close: string;
  diagram: string;
  list: string;
  current: string;
  done: string;
  warning: string;
  disabled: string;
  empty: string;
  noMatches: string;
  move: string;
  select: string;
  from: string;
  to: string;
  loop?: string;
  insufficientSpace?: string;
  openFull?: string;
  steps: (count: number) => string;
}

export type FlowPart =
  | "inline"
  | "trigger"
  | "overlay"
  | "panel"
  | "header"
  | "title"
  | "tools"
  | "close"
  | "search"
  | "input"
  | "viewport"
  | "canvas"
  | "edge"
  | "node"
  | "icon"
  | "label"
  | "description"
  | "indicator"
  | "empty"
  | "footer";

export type FlowTokens = Partial<
  Record<
    | "accent"
    | "accent-soft"
    | "background"
    | "surface"
    | "text"
    | "muted"
    | "border"
    | "edge"
    | "edge-width"
    | "success"
    | "warning"
    | "grid"
    | "overlay"
    | "radius"
    | "node-radius"
    | "shadow"
    | "width"
    | "font"
    | "z-index",
    string
  >
>;

export interface NodeContext<Data> {
  node: FlowNode<Data>;
  active: boolean;
  current: boolean;
  view: "list" | "diagram";
  defaultContent: ReactNode;
}

export interface FooterContext<Data> {
  activeNode?: FlowNode<Data>;
  query: string;
  count: number;
  defaultContent: ReactNode;
}

export interface HelpfulFlowProps<Data = unknown> {
  title: string;
  nodes: readonly FlowNode<Data>[];
  /** Omit to connect adjacent steps. An empty array expresses independent entries. */
  edges?: readonly FlowEdge[];
  /** The host can explicitly clear a route supplied by a spread config. */
  currentId?: string | undefined;
  /** Return false synchronously to cancel navigation and keep the dialog open. */
  onSelect?: ((node: FlowNode<Data>) => void) | ((node: FlowNode<Data>) => boolean);
  navigate?: (href: string, node: FlowNode<Data>) => void;
  closeOnSelect?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Supply a single ref-forwarding button, or false for an external controller. */
  trigger?: ReactElement | false;
  openOnHover?: boolean;
  hoverDelay?: number;
  /** A single key combined with Ctrl or Cmd. Opt-in to avoid global collisions. */
  hotkey?: string;
  container?: HTMLElement | null;

  searchable?: boolean;
  filter?: (node: FlowNode<Data>, query: string) => boolean;
  onQueryChange?: (query: string) => void;
  locale?: string;
  labels?: Partial<FlowLabels>;
  layout?: FlowLayout;
  /** Preferred height in CSS pixels for wrap layout. Content stays readable if it needs more space. */
  targetHeight?: number;
  /** Hard outer height limit in CSS pixels for wrap layout. */
  maxHeight?: number;
  showViewToggle?: boolean;
  edgeStyle?: EdgeStyle;
  animateEdges?: boolean;
  /** Reusable settings. Explicit component props and tokens take precedence. */
  appearance?: FlowAppearance;
  theme?: FlowTheme;
  density?: "comfortable" | "compact";
  tokens?: FlowTokens;
  classNames?: Partial<Record<FlowPart, string>>;
  styles?: Partial<Record<FlowPart, CSSProperties>>;
  /** Render non-interactive content. The outer link or button stays accessible. */
  renderNode?: (context: NodeContext<Data>) => ReactNode;
  renderFooter?: (context: FooterContext<Data>) => ReactNode;
}

/** Embedded navigation. A height limit can offer the full map in a separate dialog. */
export interface InlineHelpfulFlowProps<Data = unknown>
  extends Omit<
    HelpfulFlowProps<Data>,
    | "trigger"
    | "open"
    | "defaultOpen"
    | "onOpenChange"
    | "closeOnSelect"
    | "openOnHover"
    | "hoverDelay"
    | "hotkey"
    | "container"
  > {
  showHeader?: boolean;
}
