# HelpfulFlow

Add a compact workflow button next to a React page heading. The dialog shows a diagram, searchable destinations, the current step and a keyboard selection. Users can open a destination with a single click. Hosts keep control of routing and permissions.

Use `HelpfulFlow` for a dialog, `InlineHelpfulFlow` for a persistent guide and `RemoteHelpfulFlow` from `helpful-flow/remote` for a hosted JSON document. All three share the same stylesheet. The [migration table](../CHANGELOG.md#迁移到-helpfulflow) covers the renamed imports, CLI and CSS selectors. Existing v1 workflow files still work.

## Try it

[Open HelpfulFlow Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html) to edit a diagram, or [try the purchasing demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html) to see navigation inside an application.

Open `preview/HelpfulFlow.html` in the downloaded distribution and choose English. For the source project use Node 24, run `npm ci` and then `npm run storybook`. The first story provides live controls for layouts, colors and behavior.

Install with `npm install helpful-flow`. For a local build, run `npm pack` in the repository, then run `npm install ../helpful-flow/helpful-flow-0.3.0.tgz` in a React 18.2 or 19 app. Adjust the path to your archive.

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

The optional `hotkey="k"` listens for Ctrl or Cmd plus K. Mouse hover opens after 420 ms by default. Set `openOnHover={false}` for click-only behavior. Style each instance through `theme`, `tokens`, `classNames` and `styles`. Override content through `renderNode` and `renderFooter`. See the type definitions in `src/types.ts` (or `dist/types.d.ts` in the npm package) and the [API reference](API.md) in Chinese.

MIT. The demo includes notices for bundled dependencies.

## Workflow DSL v1

Open HelpfulFlow Studio at `preview/HelpfulFlow-Studio.html` in a browser to edit a local file, validate it, preview the workflow and export TypeScript. [Schema](../schema/flow-v1.schema.json) · [Source example](../examples/dsl/purchase.flow.json) · [Complete Chinese reference](DSL.md).

- Use `<RemoteHelpfulFlow src="/flows/purchase.flow.json" />` from `helpful-flow/remote` to fetch on first open. Set `preload` to fetch on mount. The component reuses the current result and cancels obsolete requests. Remount on authorization changes.
- Import `compileFlow` for JSON text or decoded objects and `loadFlow` for a trusted URL from `helpful-flow/dsl`. Both produce plain `HelpfulFlow` props. Keep permissions in the host application.
- Use `npx --no-install helpful-flow check flows/purchase.flow.json` and `npx --no-install helpful-flow compile flows/purchase.flow.json -o src/generated/purchase.ts` to validate and precompile. Import the default export and spread it onto `HelpfulFlow`. The CLI also emits `.mjs` with a declaration file, or plain `.json`. No DSL compiler runs on the static path.

## Inline navigation and reusable modules

Import `InlineHelpfulFlow` for an embedded guide. It uses the same graph, search, rendering hooks and activation rules as the dialog. Its server-rendered list turns into a measured graph on hydration. Set `showHeader={false}` to hide its header. Use `HelpfulFlow` for page headings and `InlineHelpfulFlow` for help pages.

Run `npm run dev` for the interactive studio. Choose 新建流程 from the flow selector to start a new draft. Use the content tab to add steps, branches and links. Entering a new module ID creates a reusable group. Open [the writing example](../examples/dsl/creation.flow.json). A v1 document uses either steps or modules. Each module contains an id, local steps and optional local paths. Qualify IDs as `module:step` in the parent currentId and paths. Only explicit connections bridge modules. There are at most 64 steps and 128 unique edges across the entire graph.

Export a section as `.module.json` and import it into a different graph. If the module ID is already in use, import it under a new ID or update the matching module in a new draft. The studio checks the original current step and all connections before applying an update. Use `.appearance.json` to reuse a style without changing the graph. Call `compileAppearance` from `helpful-flow/dsl` to validate a style before passing it as the appearance prop. Supported skins are soft, minimal and bold. Component props and tokens can override the preset. A full `.flow.json` source preserves editable modules. The compiled TS, ESM and JSON outputs contain flat props ready to render.
