# Design decisions

## Lessons from product workflows

A person who rarely handles a purchase needs context. A returning warehouse operator may only know the word “stock”. Start with the entire map, then search in place. A selection goes directly to its destination. Closing restores focus and leaves the host page intact.

| Observation | Choice |
| --- | --- |
| A permanent diagram competes with the form | Place a trigger beside the page title. Keep an inline option for help pages |
| A choice can depend on the amount | Put a short condition on the link and expose the relationship as text |
| A small screen cannot show a wide canvas clearly | Try a vertical layout, then a list with incoming steps |
| Color alone can hide a distinction | Pair state colors with badges, text and accessible descriptions |
| Another shortcut may already own Ctrl K | Leave the global shortcut opt-in |

## Public implementation references

- [cmdk](https://github.com/dip/cmdk/blob/main/README.md) informed search behavior and part-level styling.
- [Radix Dialog](https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/src/dialog.tsx) supplies the portal, focus handling and dismissal.
- [React Flow](https://github.com/xyflow/xyflow/blob/main/packages/react/src/types/component-props.ts) illustrates node and edge contracts. HelpfulFlow keeps editing in Studio.
- [Mantine](https://github.com/mantinedev/mantine/blob/master/packages/@mantine/core/src/core/styles-api/styles-api.types.ts) shows how a styles API can expose stable parts.
- [Storybook Controls](https://github.com/storybookjs/storybook/blob/next/docs/essentials/controls.mdx) lets designers and developers compare variants with real input.

## Code organization

`model.ts` builds and filters relationships before rendering. `layout.ts` uses Dagre for placement. `FlowCanvas.tsx` measures actual content and coordinates keyboard selection. Dialog and inline containers reuse these pieces. `types.ts` and `styles.ts` define the supported customization surface. The host provides icons and the router.

## Reuse in 0.3

Use [modules](modules.md) when several workflows share a stage. Each group owns its internal paths. The parent names the cross-module links. Use [appearance files](theming.md) to share visual settings across unrelated tasks. The compiler produces flat props for either container.

## Known limits

The map explains a task. The host runs transactions and tracks durable state. For large graphs, split by user task. Forced directions may scroll. Automatic layout favors readable text and can switch to a list. Long connector labels are shortened visually. Keep their full meaning in text.

## DSL boundaries

`compileFlow` validates a bounded, data-only format. It has no dependency on the DOM or React. Only trusted host code can provide callbacks and custom rendering. Validate access separately and map AI-generated IDs to known routes. See [Security](security.md).
