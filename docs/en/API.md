# HelpfulFlow API · 0.3

```tsx
import { HelpfulFlow, InlineHelpfulFlow, enUS, zhCN, matchesNode, prepareFlow } from "helpful-flow";
import type { HelpfulFlowProps, FlowEdge, FlowNode, FlowTokens } from "helpful-flow";
import "helpful-flow/styles.css";
```

Use named imports. `HelpfulFlow<Data>` infers its generic from the nodes and defaults to `unknown`. Your app provides matching React and React DOM versions.

## Choose a container

`HelpfulFlow` opens a Radix dialog from a trigger. `InlineHelpfulFlow` renders a named section in the document. They share graph data, search, keyboard controls, part names and activation rules.

Inline adds `showHeader?: boolean` (default `true`). Hiding the header keeps the accessible section name. For a diagram alone, also set `searchable={false}` and `renderFooter={() => null}`. The inline component leaves focus and page position alone and does not close on canvas clicks. It first renders a list on the server, then measures the available space on the client.

## Data and actions

| Prop | Type or default | Behavior |
| --- | --- | --- |
| `title` | Required string | Visible heading and accessible name |
| `nodes` | Required `readonly FlowNode<Data>[]` | Order controls keyboard traversal and results. Provide a new array when updating |
| `edges` | Optional `readonly FlowEdge[]` | Omit for a sequence. Pass `[]` for independent entries. Explicit edges allow branches and joins |
| `currentId` | `string \| undefined` | Marks the current step. Opening highlights it if enabled, otherwise the first available item. Explicit `undefined` clears a spread value, even with `exactOptionalPropertyTypes` |
| `onSelect` | `(node) => void` or `(node) => boolean` | A synchronous `false` cancels navigation and dismissal |
| `navigate` | `(href, node) => void` | Handles regular same-window links. For nodes without a link, use `onSelect` |
| `closeOnSelect` | `true` | Requests dialog dismissal on activation. Native navigation can still leave the page |

### FlowNode<Data>

| Field | Meaning |
| --- | --- |
| `id: string` | Required, nonblank, unique across all steps including hidden ones |
| `label: string` | Required visible action name |
| `description?: string` | Searchable summary of what the user can do |
| `keywords?: readonly string[]` | Aliases, abbreviations and terms in other languages |
| `icon?: ReactNode` | Decorative icon. Takes precedence over `symbol`, then the visible sequence number |
| `symbol?: FlowSymbol`, `tone?: FlowTone` | Serializable icon and accent. See `flowSymbols` and `flowTones` |
| `href?: string` | Relative, query, fragment, HTTP or HTTPS. Empty or invalid destinations and unsupported schemes disable the node |
| `target?` | `"_self"` by default. `"_blank"` adds `noopener noreferrer` |
| `hidden?: boolean` | Removes this step, its direct connections and its search result |
| `disabled?: boolean`, `disabledReason?: string` | Visible but unavailable. A reason takes priority over the description |
| `status?` | `"done"` or `"warning"`. The app sets these independently of authorization |
| `data?: Data` | Application payload, excluded from default search |

Each `FlowEdge` requires string `source` and `target` IDs. Optional fields are `label?: string` and `dashed?: boolean`. Edges with unavailable endpoints are omitted when the endpoint is hidden or missing. The diagram shortens labels beyond ten characters. Relationship text retains the full label.

## Opening, closing and interaction

| Dialog-only prop | Default | Behavior |
| --- | --- | --- |
| `trigger` | Built-in button | Supply one button that forwards refs and events, or `false` for external control |
| `open` | Unset | A boolean enables controlled mode. The host must update it |
| `defaultOpen` | `false` | Initial uncontrolled state |
| `onOpenChange` | Unset | `(open: boolean) => void` receives requests |
| `openOnHover` | `true` | Delay opening on mouse entry. Touch and keyboard activation work independently |
| `hoverDelay` | `420` ms | Clamped to zero. Mouse exit or press cancels the timer |
| `hotkey` | Unset | A single key such as `"k"` with Ctrl or Cmd. Ignores editing controls and other dialogs |
| `container` | `document.body` | Portal target. Provide an element after client mount |

The dialog opens with fresh search and view state. Fine pointers focus the search field when present. Touch devices prefer an available step. Hover and shortcut activation try to restore the previous control on dismissal. Inline omits the dialog props above and `closeOnSelect`.

| Shared prop | Default | Behavior |
| --- | --- | --- |
| `searchable` | `true` | Hide the field to clear its query |
| `filter` | `matchesNode` | `(node, query) => boolean` receives nonempty trimmed input |
| `onQueryChange` | Unset | `(query: string) => void` receives raw edits or clearing |
| `locale` | `"zh-CN"` | The library uses Chinese for zh-prefixed tags and English otherwise. Sets the component language |
| `labels` | Locale defaults | `Partial<FlowLabels>` overrides controls, counts and keyboard prompts. The host supplies node text |

In an inline form, Enter selects an available result. Missing matches, disabled results and modified keys do not submit the parent form. Composition events stay with the input method.

### Navigation order

1. Invalid or disabled items cannot activate. Modified clicks, middle clicks and link context menus retain native behavior.
2. A normal click or Enter calls `onSelect` first. To request confirmation, return `false` synchronously and finish later in the host.
3. If permitted, request dismissal. For ordinary same-window links, call `navigate` when provided. Otherwise let the browser follow the link.
4. For steps without URLs, use `onSelect` for actions. Keep routing in one callback to avoid duplicate navigation.

## Layout and styling

| Prop | Options | Default |
| --- | --- | --- |
| `layout` | `auto`, `horizontal`, `vertical`, `list` | `auto` |
| `showViewToggle` | Boolean. Hidden during search, with no edges or when only a list fits | `true` |
| `edgeStyle` | `curve`, `step`, `straight`. Long routes retain their bends | `curve` |
| `animateEdges` | Moving dashes that respect reduced motion | `false` |
| `appearance` | Reusable `FlowAppearance` | Classic style when no skin is set |
| `theme` | `light`, `dark`, `system` | `system` |
| `density` | `comfortable`, `compact` | `comfortable` |
| `tokens` | `FlowTokens`, 19 optional CSS values | [Theme defaults](theming.md) |
| `classNames`, `styles` | Partial records keyed by `FlowPart` with string classes or React CSS properties | Empty |
| `renderNode` | `(context: NodeContext<Data>) => ReactNode` | Icon, label and state |
| `renderFooter` | `(context: FooterContext<Data>) => ReactNode` | Keyboard tips. Return `null` to hide |

Node context contains `node`, `active`, `current`, `view` (diagram or list) and `defaultContent`. Preserve a readable name and avoid nested controls. Footer context contains optional `activeNode`, `query`, `count` and `defaultContent`.

Automatic layout measures the viewport and content. It tries horizontal, then vertical, then a list with incoming relationships. Forced directions may scroll inside the viewport. Search always returns a list.

## Utilities

- `prepareFlow(nodes, edges?)` returns visible nodes and edges. Duplicate and blank IDs throw. Missing endpoints are ignored.
- `matchesNode(node, query)` lowercases and normalizes text with NFKC. Every whitespace-separated term must match the name, description or aliases.
- `zhCN` and `enUS` are built-in labels. Override individual fields with `labels` instead of mutating exports.
- Types include `FlowTheme`, `FlowLayout`, `FlowPart`, `EdgeStyle`, `FlowLabels`, `NodeContext` and `FooterContext`.

## DSL subpaths

| Import | Exports |
| --- | --- |
| `helpful-flow/dsl` | `compileAppearance`, `compileFlow`, `loadFlow`, `serializeFlow` and `FlowDslError` without a React runtime |
| `helpful-flow/dsl` types | `FlowDefinition`, `ModularFlowDefinition`, `FlowModule`, `FlowStep`, `FlowPath`, `CompiledFlow`, `LoadFlowOptions` |
| `helpful-flow/remote` | `RemoteHelpfulFlow` and `RemoteHelpfulFlowProps`. Requires `src`, supports `preload`, `messages` and `onLoadError` |
| `helpful-flow/schema.json` | JSON Schema 2020-12 for authoring and validation |

See [Workflow DSL](DSL.md) for static builds, fetching, failure handling and permissions.
