# Quick start

Give users a searchable workflow beside the page title. Try the map below. Choose how to edit a draft, then select **Publish** to see the current step move.

<!-- live-flow -->

Use `HelpfulFlow` for a dialog, `InlineHelpfulFlow` for a persistent guide and `RemoteHelpfulFlow` from `helpful-flow/remote` for a hosted JSON document. All three share the same stylesheet. The [migration table](en/changelog.md#migrating-to-helpfulflow) covers the renamed imports, CLI and CSS selectors. Existing v1 workflow files still work.

## Try it

[Open the live demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en) and type `stock` in the search box. Press **Enter** to open **Receive goods**, then **Ctrl K** or **⌘ K** to see the updated position. You can also [edit a diagram in Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=en).

## Install

```sh
npm install helpful-flow
```

Use matching React and React DOM versions (18.2 or later in the 18.x series, or 19.x). Import the CSS once and replace the sample paths below with routes from your app.

```tsx
import { HelpfulFlow } from "helpful-flow";
import "helpful-flow/styles.css";

export function PageTitle() {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <h1>Review</h1>
      <HelpfulFlow
        locale="en"
        title="Publishing"
        currentId="review"
        nodes={[
          { id: "draft", label: "Draft", href: "/drafts" },
          { id: "review", label: "Review", href: "/review" },
          { id: "history", label: "History", href: "/history", keywords: ["archive"] },
        ]}
      />
    </header>
  );
}
```

Omit `edges` for a sequence. Pass `[]` for independent entries, or use `{ source, target, label?, dashed? }` to define a graph. Ordinary links use the browser unless you pass `navigate(href, node)`. Returning `false` synchronously from `onSelect` cancels navigation and dismissal. Hide or disable nodes for presentation only. Always authorize the destination separately.

The optional `hotkey="k"` listens for Ctrl or Cmd plus K. Mouse hover opens after 420 ms by default. Set `openOnHover={false}` for click-only behavior. Style each instance through `theme`, `tokens`, `classNames` and `styles`. Override content through `renderNode` and `renderFooter`. See the type definitions in `src/types.ts` (or `dist/types.d.ts` in the npm package) and the [API reference](en/API.md).

MIT. The demo includes notices for bundled dependencies.

## Workflow DSL v1

Open HelpfulFlow Studio at `preview/HelpfulFlow-Studio.html` in a browser to edit a local file, validate it, preview the workflow and export TypeScript. [Schema](../schema/flow-v1.schema.json) · [Source example](../examples/dsl/purchase.flow.json) · [Full reference](en/DSL.md).

- Use `<RemoteHelpfulFlow locale="en" src="/flows/purchase.flow.json" />` from `helpful-flow/remote` to fetch on first open. Set `preload` to fetch on mount. The component reuses the current result and cancels obsolete requests. Remount on authorization changes.
- Import `compileFlow` for JSON text or decoded objects and `loadFlow` for a trusted URL from `helpful-flow/dsl`. Both produce plain `HelpfulFlow` props. Keep permissions in the host application.
- Use `npx --no-install helpful-flow check flows/purchase.flow.json` and `npx --no-install helpful-flow compile flows/purchase.flow.json -o src/generated/purchase.ts` to validate and precompile. Import the default export and spread it onto `HelpfulFlow`. The CLI also emits `.mjs` with a declaration file, or plain `.json`. No DSL compiler runs on the static path.

## Inline navigation and reusable modules

Import `InlineHelpfulFlow` for an embedded guide. It uses the same graph, search, rendering hooks and activation rules as the dialog. Its server-rendered list turns into a measured graph on hydration. Set `showHeader={false}` to hide its header. Use `HelpfulFlow` for page headings and `InlineHelpfulFlow` for help pages.

Run `npm run dev` for the interactive studio. Choose **New workflow** from the flow selector to start a new draft. Use the content tab to add steps, branches and links. Entering a new module ID creates a reusable group. Open [the writing example](../examples/dsl/creation.flow.json). A v1 document uses either steps or modules. Each module contains an id, local steps and optional local paths. Qualify IDs as `module:step` in the parent currentId and paths. Only explicit connections bridge modules. There are at most 64 steps and 128 unique edges across the entire graph.

Export a section as `.module.json` and import it into a different graph. If the module ID is already in use, import it under a new ID or update the matching module in a new draft. The studio checks the original current step and all connections before applying an update. Use `.appearance.json` to reuse a style without changing the graph. Call `compileAppearance` from `helpful-flow/dsl` to validate a style before passing it as the appearance prop. Supported skins are soft, minimal and bold. Component props and tokens can override the preset. A full `.flow.json` source preserves editable modules. The compiled TS, ESM and JSON outputs contain flat props ready to render.

See the [user guide](en/guide.md), [app integration](en/integration.md) and [AI assistant prompt](en/AI.md).
