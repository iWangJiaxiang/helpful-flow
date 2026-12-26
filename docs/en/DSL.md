# Workflow DSL v1

A `.flow.json` file describes one navigation map. Product teams maintain labels and paths. The host owns routing, authorization, current state and brand. Version 1 works with HelpfulFlow 0.3.x and existing 0.2 sources. The DSL and package versions evolve separately.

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

Host the document at an application-owned URL. Include CSS once.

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

By default the first open triggers a request. Set `preload` to fetch on mount. The component reuses the result for that source. A new source clears the old search and temporary view and cancels obsolete work. Retry after failure. Use `onLoadError` to report a redacted diagnostic. Remount with a new key when the user's authorization changes.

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

`loadFlow` accepts a URL or string and optional `signal`, `headers`, `credentials` and `cache`. It limits decoded response size, even for streamed bodies. With your own client, pass JSON text or a decoded object into `compileFlow`. Spread the result into the component before providing host overrides.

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

The CLI can output TypeScript, ESM (`.mjs` and declarations) or JSON. Static output contains flat props and needs no browser-side compiler. Keep editable source files separately. Avoid overwriting an input or a linked copy of it. For a custom build, call `serializeFlow(compiled, "ts")` with `ts`, `mjs` or `json`. Validate source documents before deploying. The check command accepts workflow, module and appearance files.

## 4. Version 1 syntax

| Field | Contract |
| --- | --- |
| `version` | Required number `1` |
| `title` | Required, up to 120 characters |
| `steps` | Choose steps or modules. Zero to 64 steps in keyboard and search order |
| `modules` | Up to 64 [modules](modules.md). The whole graph allows 64 steps and 128 unique edges |
| `appearance` | Optional [style](theming.md) with restricted values |
| `$schema` | Editor hint up to 1,024 characters. Ignored at runtime |
| `currentId` | Existing step. The host may override it |
| `paths` | Up to 128 entries. Omit for sequential steps, `[]` for independent ones. Parent module paths add explicit links only |
| `layout` | `auto`, `horizontal`, `vertical` or `list` |
| `edgeStyle` | `curve`, `straight` or `step` |
| `theme` | `system`, `light` or `dark` |
| `density` | `comfortable` or `compact` |

### Steps

| Field | Contract |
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
  "title": "Purchase to receipt",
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

Expansion preserves declaration order. Repeated directed edges must agree on labels and dashing. Omitted dashing means false. Self-links and missing endpoints are rejected. Cycles between distinct nodes are allowed. Hiding B in A → B → C never creates A → C.

## 5. Validation, themes and permissions

Use UTF-8 and keep JSON text or responses within 256 KiB. Unknown fields, invalid types, bad references, limits and unsupported versions fail validation. A `FlowDslError` exposes `code` and `path`. Fix the source at that path. Schema validation complements compiler checks for graph semantics.

Keep scripts, callbacks and arbitrary CSS out of configuration. Use `compileAppearance` for a style file. For an AI or user source, map each allowed ID to a host-owned name and route. Preserve the explicit edge list when filtering nodes. Enforce authorization on the server. See [AI integration](AI.md) and [App integration](integration.md).
