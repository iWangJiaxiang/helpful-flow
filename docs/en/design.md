# Design decisions

## Lessons from product workflows

In an earlier app, people had to open a step, read its description and click again to visit the page. We put the description on the map. Now one click takes you there. If you already know what you need, you can search from the same window.

| Observation | Choice |
| --- | --- |
| A permanent diagram competes with the form | Place a trigger beside the page title. Keep an inline option for help pages |
| A choice can depend on the amount | Put a short condition on the link and expose the relationship as text |
| A small screen cannot show a wide canvas clearly | Try a vertical layout, then a list with incoming steps |
| Color alone can hide a distinction | Pair state colors with badges, text and accessible descriptions |
| An app may already use Ctrl+K | Let the app choose a shortcut |

## Public implementation references

- [cmdk](https://github.com/dip/cmdk/blob/main/README.md) informed search behavior and part-level styling.
- [Radix Dialog](https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/src/dialog.tsx) supplies the portal, focus handling and dismissal.
- [React Flow](https://github.com/xyflow/xyflow/blob/main/packages/react/src/types/component-props.ts) keeps steps and connections separate. HelpfulFlow keeps editing in Studio.
- [Mantine](https://github.com/mantinedev/mantine/blob/master/packages/@mantine/core/src/core/styles-api/styles-api.types.ts) shows how a styles API can expose stable parts.
- [Storybook Controls](https://github.com/storybookjs/storybook/blob/next/docs/essentials/controls.mdx) lets designers and developers compare variants on screen.

## Code organization

`model.ts` works out which steps connect. `layout.ts` uses Dagre to place them and reserves space below or beside each step for its return arrow. `FlowCanvas.tsx` measures the steps and wrapped conditions. The dialog and inline map share search and keyboard handling in `FlowBody.tsx`. See `types.ts` and `styles.ts` for the props and style options.

With `wrap`, `wrap.ts` groups columns into rows, keeping branches together when space permits. If the result exceeds the target height, it chooses the shortest arrangement. Alternate rows reverse direction so parallel arrows can turn in separate lanes. The text stays upright.

`targetHeight` guides layout and `maxHeight` caps the component. `FlowCanvas.tsx` accounts for controls and padding, then measures the text at different widths. Rows can give up empty space while keeping each step, arrow and condition. The measuring surface stays mounted during overflow so the map can recover after a resize or font change.

## Reuse steps and styles

Articles and course notes might share the same proofreading steps. Put those steps and their links in a [module](modules.md). Each map decides where to go after proofreading. To share the colors and spacing too, save a separate [style file](theming.md).

## When a map gets crowded

Long labels and loops can make it hard to follow crossing lines. Try shorter conditions, switch to the list or split the map by task. The arrow keys follow the order of the steps in your data. The layout decides which branch appears above the other.

## What goes in the file

The file contains data. `compileFlow` checks it in a browser or in Node without loading React. Keep functions and custom rendering in your app. For an AI draft, look up page names and URLs by ID in your route table and check access on the server. See [Security](security.md).
