/** Serializable settings shared by the editor, the DSL and React. */
export interface FlowAppearance {
  skin?: "soft" | "minimal" | "bold";
  theme?: "light" | "dark" | "system";
  density?: "comfortable" | "compact";
  edgeStyle?: "curve" | "step" | "straight";
  animateEdges?: boolean;
  grid?: boolean;
  /** Six-digit hex color. Use tokens.accent for full CSS color expressions. */
  accent?: string;
  nodeRadius?: number;
}

export const flowSymbols = [
  "file",
  "sparkles",
  "pen",
  "wand",
  "send",
  "check",
  "box",
  "cart",
  "users",
  "upload",
  "search",
] as const;
export const flowTones = ["blue", "violet", "green", "rose", "amber", "accent"] as const;
