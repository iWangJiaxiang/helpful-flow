# Working on HelpfulFlow with a coding agent

## Understand the task first

A person may know what they need and have no idea where the app puts it. Map one outcome at a time. Show their position, choices and destinations. New users can follow the diagram. Returning users can search aliases and press Enter. Keep the path from a page heading to a destination to two actions. Use an inline map for a permanent explanation. Protect the host form and scroll position.

Read the [requirements](requirements.md), [user guide](guide.md) and [design decisions](design.md). Check real routes, permission rules and state before writing steps. Use fictional examples. HelpfulFlow is distributed under MIT by Jiaxiang Wang. Keep dependency notices.

## Names and entry points

Use `helpful-flow` for npm and the CLI. Import `HelpfulFlow` for a dialog or `InlineHelpfulFlow` for a permanent guide. Load `RemoteHelpfulFlow` from `helpful-flow/remote`. Generated React code uses public imports. CSS selectors use `data-helpful-flow` and variables use `--helpful-flow-`. For older code, see [migration](changelog.md#migrating-to-helpfulflow).

## Find the right layer

- `src/index.ts` exports components. Keep the Radix dialog portal, focus handling and dismissal. Dialog and inline maps share search, navigation, layout and activation logic.
- `model.ts` builds edges before hiding endpoints. Omit edges to connect adjacent steps or pass an empty array for independent entries. Disabled reasons stay visible. Current position, keyboard selection and completion are independent.
- `layout.ts` uses Dagre. `FlowCanvas.tsx` measures actual content. Narrow screens can use a list with incoming relationships. Include textual state and direction for screen readers.
- `types.ts` and `styles.ts` hold public contracts. Scope styles to the component and its descendants. Preserve a consistent theme across trigger, overlay and panel.
- `dsl.ts` validates Studio, CLI and remote input. Update the schema, error paths, [specification](DSL.md), fixtures and output together. Keep v1 compatibility and a React-free DSL entry.
- Use trusted host mappings for AI or remote input. Studio must never activate imported routes. Validate authorization at the destination.

## Development and delivery

Use Node 24 and npm 11. Run `npm ci`, `npm run dev` and `npm run storybook`. Prefer clear names and existing code. Edit Markdown and sources directly. Build the site and standalone demos with `npm run build:docs`.

1. Update [API documentation](API.md) and examples for behavior changes. Check the editable source, preview and exports round trip.
2. Run `npm run check`. Check English and Chinese, phone and desktop widths, keyboard input, cancellation, long labels, dark mode and focus restoration.
3. Before a release, run `npm run release:check` and verify actual archives in clean applications. Use [the release workflow](release.md) for npm Trusted Publishing, GitHub Packages and GitHub Releases. A push to master deploys the documentation separately.
