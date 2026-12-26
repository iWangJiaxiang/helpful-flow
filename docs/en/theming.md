# Theming and customization

## Share a theme across projects

Import `helpful-flow/styles.css` once. Place reusable values in a typed object. The same tokens reach the trigger, dialog and backdrop even when the panel renders in a portal.

```tsx
import { HelpfulFlow, type FlowNode, type FlowTokens } from "helpful-flow";
import "helpful-flow/styles.css";

const brand = {
  accent: "light-dark(#126548, #81e0b5)",
  "node-radius": "6px",
  radius: "14px",
  width: "960px",
  "edge-width": "2px",
  font: "Inter, system-ui, sans-serif",
} satisfies FlowTokens;

export function TeamFlow({ nodes }: { nodes: FlowNode[] }) {
  return <HelpfulFlow locale="en" title="Set up a team" nodes={nodes}
    theme="system" tokens={brand} density="compact" edgeStyle="step"
    classNames={{ trigger: "team-entry", panel: "team-flow" }}
    styles={{ title: { fontWeight: 700 } }} />;
}
```

Connect `theme` to your app’s color switch or use `system` to follow the browser. If the button changes color but the dialog doesn’t, check where you defined the CSS variable. A dialog in a portal can sit outside the button’s parent. Pass `tokens` to color both, define the variable at the root or choose a different `container`.

## Token reference

A key such as `accent` sets `--helpful-flow-accent`. Use CSS strings with units for lengths and a numeric string for stacking order.

| Token | Use | Light / dark or shared default |
| --- | --- | --- |
| `accent` | Focus, current step and active links | `#2658cf` / `#95b6ff` |
| `accent-soft` | Selected background | 9% accent mixed with surface |
| `surface` | Panel and nodes | `#fff` / `#202431` |
| `background` | Canvas | `#f7f9fc` / `#151821` |
| `text`, `muted` | Labels and descriptions | `#182339` / `#f3f6ff` and `#58667d` / `#b2bbce` |
| `border`, `grid` | Outlines and dots | `#dce2eb` / `#3b4356` and `#dbe2ed` / `#303745` |
| `edge`, `edge-width` | Links and thickness | `#94a3bc` / `#78869f` and `1.65px` |
| `success`, `warning` | Done and attention states | `#087656` / `#56d9ae` and `#a45806` / `#ffbb71` |
| `overlay`, `shadow` | Backdrop and elevation | Translucent dark background and a two-layer shadow |
| `radius`, `node-radius` | Panel and node corners | `19px` and `12px` |
| `width`, `z-index` | Maximum width and backdrop stack | `980px` and `1000`. The panel sits one level higher |
| `font` | Font family | System stack with Chinese fallbacks |

## Target individual parts

`styles` supplies inline properties. `classNames` appends classes. Use `data-helpful-flow` selectors after the base CSS. Keep focus outlines and disabled reasons visible.

```css
.team-flow {
  --helpful-flow-grid: transparent;
}
.team-flow [data-helpful-flow="node"][data-current="true"] [data-helpful-flow="label"] {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.team-flow [data-helpful-flow="edge"][data-dashed] {
  stroke-dasharray: 2 5;
}
```

| Region | FlowPart names |
| --- | --- |
| Roots | inline, trigger, overlay, panel |
| Header and search | header, title, tools, close, search, input |
| Diagram and list | viewport, canvas, edge, node |
| Node details | icon, label, description, indicator |
| Other | empty, footer |

Roots expose `data-theme`, `data-density`, `data-skin` and `data-grid`. Read `data-view` on the viewport. Nodes expose `data-id`, `data-active`, `data-current`, `data-status` and optional `data-tone`. Status values are open, lock, done and warning. Edges expose active, dashed and animated data attributes. Set panel width with tokens and leave measured canvas positions intact.

## Replace content

```tsx
import { InlineHelpfulFlow, type FlowNode } from "helpful-flow";

export function SupportMap({ nodes }: { nodes: FlowNode[] }) {
  return <InlineHelpfulFlow locale="en" title="Help" nodes={nodes}
    renderNode={({ current, defaultContent }) =>
      <span style={{ fontWeight: current ? 700 : 400 }}>{defaultContent}</span>}
    renderFooter={({ count }) => <small>{count} available entries</small>} />;
}
```

The step is already a button or link. Render its icon and text inside that control. Return `null` from `renderFooter` to hide the keyboard hints.

## Distribute a standalone style

Download the [forest preset](../../examples/dsl/forest.appearance.json). Import it in Studio or validate the object with `compileAppearance` from `helpful-flow/dsl`. It accepts `skin` (soft, minimal, bold), `theme`, `density`, `edgeStyle`, booleans `animateEdges` and `grid`, a six-digit hex `accent` and an integer `nodeRadius` from 0 to 28. If a field has the wrong name or value, the error points you to it.

When two settings disagree, check them in this order.

- For a local map, the component prop wins, followed by `appearance` and the built-in default.
- For a remote map’s theme, density and connectors, check component props, component `appearance`, remote props and remote `appearance` in that order.
- For CSS variables, root inline styles override tokens. Tokens override the skin and appearance settings.

Set fonts, stacking order and classes in your app. Try both light and dark modes and check whether you can see the text, focus ring and connectors.

For custom design systems, load `helpful-flow/styles/base.css` and optionally `helpful-flow/styles/skins.css` in that order. The full stylesheet includes both without a global reset.
