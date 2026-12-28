# Changelog

## 0.6.1

Fixed a React update loop that could leave a wrapped workflow blank when a row had a fractional pixel height.

## 0.6.0

- Use `targetHeight` for the preferred height and `maxHeight` to cap the whole wrapped map, including controls. Rename the old `maxHeight` to `targetHeight` to retain the flexible height behavior from 0.5.
- Wrapping now adjusts step widths, spacing and row breaks while preserving font size and full conditions. If space runs out, inline maps offer **Open full workflow**.
- Both settings work in React, DSL v1, the schema, the CLI and Studio. Try [File delivery](../../examples/dsl/delivery.flow.json) or see the [React example](API.md#fit-a-long-map-into-a-fixed-width).

## 0.5.0

- Use `layout="wrap"` to reflow a map when its container changes width. Branches, joins, return paths and self-loops keep their arrows and full conditions. Other layouts keep their existing behavior.
- `maxHeight` sets a target of 360 CSS pixels by default. Wrapping adjusts row breaks and spacing. Content that needs more room keeps its font size and uses more height.
- DSL v1, the schema, the CLI and Studio all support both settings. Try [File delivery](../../examples/dsl/delivery.flow.json) or see the [React example](API.md#fit-a-long-map-into-a-fixed-width).

## 0.4.0

- DSL v1 accepts self-loops. Set `from` and `to` to the same step or write `"execution -> execution"`. In Studio, choose **Return to this step** under **Next steps** or open [Retry a request](../../examples/dsl/retry.flow.json).
- Inline and dialog maps show the return arrow even when permissions leave just one visible step. Long conditions wrap on the map. Lists and screen readers include the full condition.
- Open **AI navigation** in Studio to look up a step by name or alias and download `llms.txt` for a local agent. The new `helpful-flow agent` command queries the same workflow. Apps can tell an agent which tools are available at each step through `helpful-flow/agent`.
- [Try a delivery](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=en) or [watch the Codex replay](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=en&mode=codex). A fresh session found the map, posted one receipt and checked stock. Use `npm run demo:codex -- --locale en --no-instructions` to create a [sample warehouse](local-agents.md) without `AGENTS.md`.
- Diagrams, Studio, the CLI and agent queries now recognize joined terms. For example, `manualedit` matches the alias “manual” and “edit” in **Edit by hand** on the same step.

## 0.3.2

[npm](https://www.npmjs.com/package/helpful-flow) and [GitHub Packages](https://github.com/iWangJiaxiang/helpful-flow/pkgs/npm/helpful-flow) now display the English README by default. Use the link below the title to read the Chinese guide, or open `GUIDE.zh-CN.md` in the package to read it offline. The components, CLI and workflow files work as before.

## 0.3.1

The English and Chinese guides now include a working React example and a [coding assistant prompt](AI.md). Try the [demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html), type `stock` and press Enter to reach Receive goods. Install `helpful-flow` from npm or `@iwangjiaxiang/helpful-flow` from GitHub Packages. The CLI emits type imports for the installed package name. GitHub Releases include the standalone demos and complete static documentation.

## 0.3.0

- Introduced the Markdown documentation site, standalone demos, GitHub Actions publishing and the HelpfulFlow name.
- Added `InlineHelpfulFlow` with shared search, keyboard behavior, measurements and a server-rendered list.
- You can link modules, pick built-in icons and colors, and share styles. Existing DSL v1 files still work.
- In Studio, you can start a new workflow, edit branches, import modules and try a replacement in a separate draft.
- Improved TypeScript optional property handling, protected CLI files and added independent install checks.

### Migrating to HelpfulFlow

Update package and API identifiers while keeping your business data, v1 steps, paths, IDs and callbacks.

| Earlier name | Current name |
| --- | --- |
| `flowmap-palette` | `helpful-flow`. Preserve CSS, DSL, remote and schema subpaths |
| `FlowMapPalette`, `FlowMapPaletteProps` | `HelpfulFlow`, `HelpfulFlowProps` |
| `FlowMap`, `FlowMapProps` | `InlineHelpfulFlow`, `InlineHelpfulFlowProps` |
| `RemoteFlowMapPalette` and its props | `RemoteHelpfulFlow`, `RemoteHelpfulFlowProps` from `helpful-flow/remote` |
| `flowmap check`, `flowmap compile` | `helpful-flow check`, `helpful-flow compile` |
| `data-fmp`, `.fmp`, `.fmp-*`, `--fmp-*` | `data-helpful-flow`, `.helpful-flow`, `.helpful-flow-*`, `--helpful-flow-*` |

Update imports and scripts. A temporary alias such as `import { HelpfulFlow as FlowMapPalette } from "helpful-flow"` can simplify large migrations. Existing tokens, classNames and styles keep their keys. Re-export Studio examples and recompile static sources and declarations. Upgrade all readers before using new DSL fields. See [modules](modules.md).

## 0.2.0

Introduced DSL v1, JSON Schema, runtime and remote entry points, the check and compile commands, TS, ESM and JSON output, an offline editor and expanded Storybook coverage.

## 0.1.0

Initial standalone source delivery with a compact trigger, optional hover and keyboard activation, controlled dialogs, searchable diagrams and lists, branching routes, native links, disabled reasons, theme overrides, English and Chinese labels and TypeScript declarations.
