import type { CSSProperties } from "react";
import type { FlowPart, HelpfulFlowProps } from "./types.js";

type Appearance = Pick<
  HelpfulFlowProps,
  "appearance" | "theme" | "density" | "tokens" | "classNames" | "styles" | "layout" | "maxHeight"
>;

export function createParts({
  appearance,
  theme,
  density,
  tokens,
  layout,
  maxHeight,
  classNames,
  styles,
}: Appearance) {
  // Portal roots cannot inherit custom properties from the trigger.
  const defaults: typeof tokens = {};
  const color = appearance?.accent;
  if (color && /^#[a-f0-9]{6}$/i.test(color)) {
    defaults.accent = color;
  }
  if (appearance?.nodeRadius !== undefined) {
    defaults["node-radius"] = `${appearance.nodeRadius}px`;
  }
  const variables = Object.fromEntries(
    Object.entries({ ...defaults, ...tokens }).map(([name, value]) => [
      `--helpful-flow-${name}`,
      value,
    ]),
  );
  return (part: FlowPart) => {
    const root = part === "inline" || part === "trigger" || part === "overlay" || part === "panel";
    const className = [root && "helpful-flow", `helpful-flow-${part}`, classNames?.[part]]
      .filter(Boolean)
      .join(" ");
    const style: CSSProperties | undefined = root
      ? { ...variables, ...styles?.[part] }
      : styles?.[part];
    if (
      style &&
      layout === "wrap" &&
      maxHeight != null &&
      (part === "inline" || part === "panel")
    ) {
      style.maxHeight = maxHeight;
    }
    return {
      className,
      style,
      "data-helpful-flow": part,
      "data-skin": root ? appearance?.skin : undefined,
      "data-grid": root ? appearance?.grid : undefined,
      "data-theme": root ? (theme ?? appearance?.theme ?? "system") : undefined,
      "data-density": root ? (density ?? appearance?.density ?? "comfortable") : undefined,
    };
  };
}
export type PartProps = ReturnType<typeof createParts>;
