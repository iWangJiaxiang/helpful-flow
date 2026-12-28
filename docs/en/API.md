# HelpfulFlow API · 0.6

```tsx
import { HelpfulFlow, InlineHelpfulFlow, enUS, zhCN, matchesNode, prepareFlow } from "helpful-flow";
import type { HelpfulFlowProps, FlowEdge, FlowNode, FlowTokens } from "helpful-flow";
import "helpful-flow/styles.css";
```

Use named imports. `HelpfulFlow<Data>` infers its generic from the nodes and defaults to `unknown`. Your app provides matching React and React DOM versions.

## Choose a container

Use `HelpfulFlow` for a button that opens the map in a Radix dialog. Use `InlineHelpfulFlow` to place a named section on the page. Both share the same data, search, keyboard controls, style hooks and navigation.

Inline adds `showHeader?: boolean` (default `true`). Hiding the header keeps the accessible section name. For a diagram alone, also set `searchable={false}` and `renderFooter={() => null}`. The inline component leaves focus and page position alone and does not close on canvas clicks. It first renders a list on the server, then measures the available space on the client.

## Data and actions

| Prop | Type or default | Behavior |
| --- | --- | --- |
| `title` | Required string | Visible heading and accessible name |
| `nodes` | Required `readonly FlowNode<Data>[]` | Order controls keyboard navigation and results. Provide a new array when updating |
| `edges` | Optional `readonly FlowEdge[]` | Omit for a sequence. Pass `[]` for independent entries. Explicit edges allow branches, joins and self-loops |
| `currentId` | `string \| undefined` | Marks the current step. Opening highlights it if enabled, otherwise the first available item. Explicit `undefined` clears a spread value, even with `exactOptionalPropertyTypes` |
| `onSelect` | `(node) => void` or `(node) => boolean` | Return `false` synchronously to stay on the page and keep the dialog open |
| `navigate` | `(href, node) => void` | Handles regular same-window links. For nodes without a link, use `onSelect` |
| `closeOnSelect` | `true` | Closes the dialog when you choose a step. Regular links can still open another page |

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
| `data?: Data` | Extra data passed to callbacks. Search skips this field |

Give each `FlowEdge` two string IDs, `source` and `target`. Add `label?: string` for a condition or `dashed?: boolean` for a dashed line. Use the same ID twice for a self-loop, for example `{ source: "execution", target: "execution", label: "Retry if the outcome is unclear" }`. The loop stays visible if permissions leave only that step. Hiding the step removes all its links.

Inline and dialog maps wrap long conditions. Lists and screen reader descriptions identify a self-loop with “Return to this step” and keep the full condition. Use `labels={{ loop: "Retry this step" }}` to change the wording. The app handles any retries.

## Opening, closing and interaction

| Dialog-only prop | Default | Behavior |
| --- | --- | --- |
| `trigger` | Built-in button | Supply one button that forwards refs and events, or `false` for external control |
| `open` | Unset | In controlled mode, pass a boolean and update it from your app |
| `defaultOpen` | `false` | Initial uncontrolled state |
| `onOpenChange` | Unset | `(open: boolean) => void` receives requests |
| `openOnHover` | `true` | Delay opening on mouse entry. Touch and keyboard activation work independently |
| `hoverDelay` | `420` ms | Clamped to zero. Mouse exit or press cancels the timer |
| `hotkey` | Unset | A single key such as `"k"` with Ctrl or Cmd. Ignores editing controls and other dialogs |
| `container` | `document.body` | Portal target. Provide an element after client mount |

Each time the dialog opens, it resets the search and view. With a mouse, focus starts in the search box. On touch screens or with search turned off, focus starts on an available step. If you opened the map with a shortcut or by hovering, closing it returns focus to the previous control when available. The inline map skips the dialog props above and `closeOnSelect`.

| Shared prop | Default | Behavior |
| --- | --- | --- |
| `searchable` | `true` | Hide the field to clear its query |
| `filter` | `matchesNode` | `(node, query) => boolean` receives nonempty trimmed input |
| `onQueryChange` | Unset | `(query: string) => void` receives raw edits or clearing |
| `locale` | `"zh-CN"` | The library uses Chinese for zh-prefixed tags and English otherwise. Sets the component language |
| `labels` | Locale defaults | `Partial<FlowLabels>` overrides controls, counts and keyboard prompts. Step text comes from `nodes` |

In an inline form, Enter selects an available result. Missing matches, disabled results and modified keys do not submit the parent form. Composition events stay with the input method.

### Navigation order

1. Disabled steps and invalid links stay inactive. The browser handles modified clicks, middle clicks and context menus on valid links.
2. A click or Enter calls `onSelect` first. If you need to ask before leaving, return `false` synchronously. Open the page yourself after confirmation.
3. Unless you cancel, the dialog asks to close when `closeOnSelect` is on. For a link in the current tab, it calls `navigate` if provided. Otherwise the browser opens the link.
4. For steps without a URL, handle the action in `onSelect`. For links, leave routing to `navigate` so the page opens once.

## Layout and styling

| Prop | Options | Default |
| --- | --- | --- |
| `layout` | `auto`, `wrap`, `horizontal`, `vertical`, `list` | `auto` |
| `targetHeight` | Preferred height for `wrap`, a positive integer in CSS pixels | `maxHeight` if set, otherwise `360` |
| `maxHeight` | Hard limit on the entire component for `wrap`, a positive integer in CSS pixels | No limit |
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

Node context contains `node`, `active`, `current`, `view` (diagram or list) and `defaultContent`. Include a readable name. The outer element is already a button or link. Footer context contains optional `activeNode`, `query`, `count` and `defaultContent`.

Automatic layout measures the viewport and content. It tries horizontal, then vertical, then a list with the previous steps. Forced directions may scroll inside the viewport. Search always returns a list.

### Fit a long map into a fixed width

For a 960 × 360 pixel slot, try the [file delivery example](../../examples/dsl/delivery.flow.json) as `definition`. If the page already has a heading, give that space to the diagram.

```tsx
<InlineHelpfulFlow
  {...compileFlow(definition)}
  layout="wrap"
  targetHeight={300}
  maxHeight={360}
  showHeader={false}
  searchable={false}
  renderFooter={() => null}
/>
```

`wrap` measures the container and rendered text. Follow the arrows from left to right on the first row and right to left on the next. Branches, joins, return paths and self-loops keep their conditions. When branches join across a row break, each arrow lands at a separate point on the step. Resizing the container reflows the diagram. Keyboard navigation still follows the step array.

This example aims for 300px and can use up to 360px. The map measures several widths for steps and labels, tightens gaps and tries different row breaks. Text stays at its original font size and long conditions wrap. Both settings apply only to `wrap`.

- `targetHeight` sets the preferred height. With only a target, the map can grow taller. Inline maps include controls in the target. Dialogs apply it to the canvas.
- `maxHeight` caps the whole component, including the title, search, footer, borders and padding. Set just `maxHeight={360}` to use 360px for both values. The limit takes precedence over a higher target.
- If no arrangement fits, the map shows a notice. On an inline map, choose **Open full workflow** to view it in a separate dialog. The original slot keeps its limit. The map retries when the container widens. Customize the wording with `labels.insufficientSpace` and `labels.openFull`.

Check the result with your actual fonts and longest translations. After measurement, a map with a limit sets `data-fit="fit"` or `data-fit="overflow"` on `.helpful-flow-fit`. To verify that the whole diagram fits, check for `fit` together with `data-view="diagram"` and count the visible steps and arrows. An overflow notice means the diagram did not fit.

**Upgrading from 0.5**  To keep the former behavior where maps can grow taller, rename `maxHeight` to `targetHeight` and leave `maxHeight` unset.

## Utilities

- `prepareFlow(nodes, edges?)` returns visible nodes and edges. Duplicate and blank IDs throw. Missing endpoints are ignored.
- `matchesNode(node, query)` applies NFKC normalization and lowercases the name, description and aliases. Every whitespace-separated term must match the same step. Each term is tried literally first. If that fails, a joined term such as `manualedit` can match “manual” in the aliases and “edit” in **Edit by hand**.
- A split must cover the whole term in at least two parts, each at least two Unicode characters long. Han, kana and Hangul can match continuous fragments. Other scripts require whole words for this fallback. No characters are dropped and no words are borrowed from other steps. Only alphanumeric terms up to 64 UTF-16 code units after normalization are split. Literal matching has no such limit.
- `zhCN` and `enUS` are built-in labels. Override individual fields with `labels` instead of mutating exports.
- Types include `FlowTheme`, `FlowLayout`, `FlowPart`, `EdgeStyle`, `FlowLabels`, `NodeContext` and `FooterContext`.

## Local agents

Import these read-only functions from `helpful-flow/agent`. They use no React runtime, DOM or file system. Supply compiled workflows or the same graph data as the React components.

| Function | Behavior |
| --- | --- |
| `getAgentContext(flow, options?)` | Accepts `title`, `nodes`, optional `edges` and `currentId`. Applies `prepareFlow` and returns an `AgentContext` |
| `serializeAgentGuide(context, locale?)` | Returns Markdown for a local `llms.txt`. Locales starting with `zh` use Chinese labels. English is the default. Step text stays in its original language |

`AgentOptions` accepts either `query` or `id`. Providing both throws a `TypeError`. A query uses `matchesNode` and also matches exact IDs and local routes. Use `id` for exact ID lookup. Omit filters or pass a blank query for all visible steps. Set `tools?: ReadonlyMap<string, AgentTool>` to associate full step IDs with a tool `name` and optional `required` input names.

`AgentContext` includes `version: 1`, `title`, a visible `currentId` when available and `steps` in source order. Each `AgentStep` has immediate neighbors in `upstream` and `downstream`. Each `AgentConnection` takes its optional `condition` from the edge label. No matches produce an empty `steps` array.

Only local paths, queries and fragments appear as destinations. Disabled steps keep their reason and omit `href` and `tool`. Node `data`, icons and styles stay out of the result. See [local queries, tool binding and permissions](local-agents.md).

## DSL subpaths

| Import | Exports |
| --- | --- |
| `helpful-flow/dsl` | `compileAppearance`, `compileFlow`, `loadFlow`, `serializeFlow` and `FlowDslError` without a React runtime |
| `helpful-flow/dsl` types | `FlowDefinition`, `ModularFlowDefinition`, `FlowModule`, `FlowStep`, `FlowPath`, `CompiledFlow`, `LoadFlowOptions` |
| `helpful-flow/remote` | `RemoteHelpfulFlow` and `RemoteHelpfulFlowProps`. Requires `src`, supports `preload`, `messages` and `onLoadError` |
| `helpful-flow/schema.json` | JSON Schema 2020-12 for authoring and validation |

See [Workflow DSL](DSL.md) for static builds, fetching, failure handling and permissions.
