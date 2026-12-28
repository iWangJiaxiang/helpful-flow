# Workflow DSL v1

A `.flow.json` file holds the steps, wording and branches for one map. Your app decides which step is current and where links lead. HelpfulFlow 0.6.x reads existing DSL v1 files from 0.2 through 0.5. The file format has its own version number.

## 1. Start with three steps

Save this as `flows/publishing.flow.json`. Omitting `paths` connects adjacent steps.

```json
{
  "version": 1,
  "title": "Publishing",
  "currentId": "review",
  "steps": [
    { "id": "draft", "label": "Draft", "href": "/drafts" },
    { "id": "review", "label": "Review", "href": "/review" },
    { "id": "publish", "label": "Publish", "href": "/publish" }
  ]
}
```

Download the [linear example](../../examples/dsl/publishing.flow.json), [purchase branches](../../examples/dsl/purchase.flow.json) or [JSON Schema](../../schema/flow-v1.schema.json). The optional `$schema` URL in the examples assumes the repository layout. For an app with a node_modules directory next to flows, set it to `../node_modules/helpful-flow/schema/flow-v1.schema.json` or omit it.

## 2. Load a workflow at runtime

### Minimal setup

Serve the file from a URL you control. Import the stylesheet once.

```tsx
import { RemoteHelpfulFlow } from "helpful-flow/remote";
import "helpful-flow/styles.css";

export function EditorHeader() {
  return <RemoteHelpfulFlow
    src="/flows/publishing.flow.json"
    locale="en"
    currentId="review"
    messages={{ loading: "Loading steps…", error: "Workflow unavailable", retry: "Try again" }}
  />;
}
```

The first time someone opens the map, the component fetches the file. Set `preload` to fetch it on mount. Reopening the map reuses that copy. Changing `src` cancels the previous request and resets the search and view.

If loading fails, the user can retry. Use `onLoadError` to log the error code and field name. When someone switches accounts or permissions change, give the component a new React `key` so it fetches a fresh copy.

### Existing request layer, server or router

```ts
import { compileFlow, loadFlow, FlowDslError } from "helpful-flow/dsl";

export async function getWorkflow(url: string, signal: AbortSignal) {
  try {
    return await loadFlow(url, { signal, credentials: "same-origin", cache: "no-cache" });
  } catch (error) {
    if (error instanceof FlowDslError) console.warn(error.code, error.path);
    throw error;
  }
}

export function fromResponse(value: unknown) {
  return compileFlow(value);
}
```

`loadFlow` accepts a URL or string and optional `signal`, `headers`, `credentials` and `cache`. It limits decoded response size, even for streamed bodies. With your own client, pass JSON text or a decoded object into `compileFlow`. Spread the result first, then pass props such as `currentId` to override the defaults.

## 3. Precompile at build time

```sh
npx --no-install helpful-flow check flows/publishing.flow.json
npx --no-install helpful-flow compile flows/publishing.flow.json -o src/generated/publishing.ts
```

```tsx
import { HelpfulFlow } from "helpful-flow";
import publishing from "./generated/publishing";
import "helpful-flow/styles.css";

export function Publishing() {
  return <HelpfulFlow {...publishing} locale="en" currentId="review" />;
}
```

The CLI generates TypeScript, ESM (`.mjs` with declarations) or JSON. Import the result as props, as shown above. The browser can render the map without loading the compiler. Keep the original `.flow.json` for edits.

Use `helpful-flow agent flows/publishing.flow.json --id review` to find the steps before and after Review in the example above. The same source also produces a [local agent guide](local-agents.md). Keep editing the source and regenerate the guide after changes.

Run `check` on workflows, modules or styles. Run `compile` on one complete workflow at a time and choose a separate output file. For a custom build, call `serializeFlow(compiled, "ts")` with `ts`, `mjs` or `json`.

## 4. Version 1 syntax

| Field | How to use it |
| --- | --- |
| `version` | Required number `1` |
| `title` | Required, up to 120 characters |
| `steps` | Choose steps or modules. Zero to 64 steps in keyboard and search order |
| `modules` | Up to 64 [modules](modules.md). The whole graph allows 64 steps and 128 unique edges |
| `appearance` | Optional [style](theming.md) with restricted values |
| `$schema` | Editor hint up to 1,024 characters. Ignored at runtime |
| `currentId` | ID of an existing step. Your app can set this from the route |
| `paths` | Up to 128 entries. Omit for sequential steps, `[]` for independent ones. In a modular workflow, write each link between modules at the top level |
| `layout` | `auto`, `wrap`, `horizontal`, `vertical` or `list` |
| `targetHeight` | Preferred height for `wrap`, a positive integer in CSS pixels. Defaults to `maxHeight` if set, otherwise `360` |
| `maxHeight` | Hard limit on the whole component for `wrap`, a positive integer in CSS pixels. No limit by default |
| `edgeStyle` | `curve`, `straight` or `step` |
| `theme` | `system`, `light` or `dark` |
| `density` | `comfortable` or `compact` |

[File delivery](../../examples/dsl/delivery.flow.json) sets `"layout": "wrap"`, `"targetHeight": 300` and `"maxHeight": 360` at the top level. In Studio, choose **Style → Layout → Wrap** to edit the target and limit separately. The map can exceed the target up to the limit. If it still cannot fit, a notice appears. Rename `maxHeight` to `targetHeight` to keep the flexible height behavior from 0.5. See [layout details](API.md#fit-a-long-map-into-a-fixed-width).

### Steps

| Field | How to use it |
| --- | --- |
| `id` | Required. Unique even when hidden. 1–64 characters. Start with a Latin letter, digit, underscore or character in U+3400–U+9FFF. Later characters can also include a dot, colon or hyphen |
| `label` | Required visible name, up to 80 characters |
| `href` | Optional `/path`, `?query` or `#fragment`, up to 1,024 characters. Rejects protocol-relative URLs, external schemes, backslashes, spaces and control characters. Omit to handle with `onSelect` |
| `description`, `keywords` | Up to 300 characters and 16 aliases of up to 64 characters each |
| `disabled`, `disabledReason` | Boolean and optional reason of up to 200 characters |
| `hidden` | Boolean. A hidden step and its incident edges disappear |
| `symbol` | file, sparkles, pen, wand, send, check, box, cart, users, upload or search |
| `tone` | blue, violet, green, rose, amber or accent |
| `status` | `done` or `warning`. A visual status only |

### Paths

A chain uses ASCII `->`, accepts whitespace around IDs and needs at least two IDs. Its maximum length is 4,096 characters. Use an object to add a short condition (up to 64 characters) or a dashed line.

```json
{
  "version": 1,
  "title": "Purchasing",
  "steps": [
    { "id": "request", "label": "Request" },
    { "id": "review", "label": "Review" },
    { "id": "direct", "label": "Direct order" },
    { "id": "contract", "label": "By contract" },
    { "id": "receive", "label": "Receive goods" }
  ],
  "paths": [
    "request -> review",
    { "from": "review", "to": "direct", "label": "Small" },
    { "from": "review", "to": "contract", "label": "Large", "dashed": true },
    "direct -> receive",
    "contract -> receive"
  ]
}
```

The compiler expands paths in order. Both endpoints must exist. Duplicate arrows must have matching labels and line styles. Leaving out `dashed` means `false`. The limit is 128 distinct arrows. Long conditions wrap on the diagram. If you hide B in A → B → C, both arrows disappear.

### Self-loops and retries

Starting with HelpfulFlow 0.4.0, `from` and `to` can point to the same step. The arrow below tells the reader when to return to **Send request**. Your app decides whether to retry.

```json
{
  "version": 1,
  "title": "Retry a request",
  "steps": [{ "id": "execution", "label": "Send request" }],
  "paths": [
    { "from": "execution", "to": "execution", "label": "Retry the original request if the outcome is unclear" }
  ]
}
```

For an unlabeled loop, use `"execution -> execution"`. Inside a module, use its local IDs. In the [example with a success branch](../../examples/dsl/retry.flow.json), set `hidden: true` on **View receipt**. Only **Send request** and its loop remain. Hiding **Send request** also hides its loop.

## 5. Validation, themes and permissions

Save files as UTF-8. JSON text and downloads can be up to 256 KiB. The schema helps your editor catch typos. The compiler also checks for duplicate IDs, broken links and conflicting paths. If you get a `FlowDslError`, look at `code` for the cause and `path` for the field. For example, `$.paths[3]` points to the fourth path.

Use `compileAppearance` to check a style file. Define callbacks, custom CSS and rendering in your app. For a map supplied by a user or AI, look up each step ID in your route table. Keep the compiled `edges` when filtering out steps so the remaining steps keep their original connections. Check permissions on the server. See [Map a task with AI](AI.md) and [App integration](integration.md).
