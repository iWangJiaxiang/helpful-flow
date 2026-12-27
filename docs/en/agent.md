# Working on HelpfulFlow with a coding agent

## Understand the task first

Start with a question someone might ask, such as “Where do I log this delivery?” Find the receiving page and the steps that lead to it. Use familiar search terms such as “stock.” People should be able to open the map from the page title and reach a page in two clicks. Put descriptions right on the steps. Use an inline map for help pages. Preserve the form and scroll position when the map closes.

Read the [requirements](requirements.md), [user guide](guide.md) and [design decisions](design.md). Check the app’s routes, role checks and progress records before writing steps. Use fictional examples. HelpfulFlow is distributed under MIT by Jiaxiang Wang. Keep dependency notices.

## Names and entry points

Use `helpful-flow` for npm and the CLI. Import `HelpfulFlow` for a dialog or `InlineHelpfulFlow` for a permanent guide. Load `RemoteHelpfulFlow` from `helpful-flow/remote`. Generated React code uses public imports. CSS selectors use `data-helpful-flow` and variables use `--helpful-flow-`. For older code, see [migration](changelog.md#migrating-to-helpfulflow).

## Find the right layer

- `src/index.ts` exports components. Keep the Radix dialog portal, focus handling and dismissal. Dialog and inline maps share search, navigation, layout and activation logic.
- `model.ts` connects steps before hiding any of them. Omit edges to connect adjacent steps or pass an empty array for independent entries. Disabled reasons stay visible. Current position, keyboard selection and completion are independent.
- `layout.ts` uses Dagre. `FlowCanvas.tsx` measures the rendered text. Narrow screens can use a list with incoming relationships. Include textual state and direction for screen readers.
- `types.ts` and `styles.ts` define public props and styles. Scope styles to the component and its descendants. Preserve a consistent theme across trigger, overlay and panel.
- `dsl.ts` validates Studio, CLI and remote input. Update the schema, error paths, [specification](DSL.md), fixtures and output together. Keep v1 compatibility and a React-free DSL entry.
- `src/agent.ts` provides [local agent queries](local-agents.md). Keep tool names in the host app. The three offline HTML files and the separate Codex workspace share the same sample workflows.
- For AI or remote input, validate the file and look up step IDs in the app’s route table. Keep previews inside Studio. Check permissions on the server for each request.

## Development and delivery

Use Node 24 and npm 11. Run `npm ci`, `npm run dev` and `npm run storybook`. Prefer clear names and existing code. Edit Markdown and sources directly. Build the site and standalone demos with `npm run build:docs`.

1. When behavior changes, update the [API reference](API.md) and examples. Import a file, edit it, preview the map, export the source and open it again.
2. Run `npm run check`. Check English and Chinese, phone and desktop widths, keyboard input, cancellation, long labels, dark mode and focus restoration.
3. Before a release, run `npm run release:check` and install the resulting archives in fresh projects. Use [the release workflow](release.md) for npm Trusted Publishing, GitHub Packages and GitHub Releases. A push to master deploys the documentation separately.
