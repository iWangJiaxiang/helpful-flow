# HelpfulFlow requirements · 0.6

## Goals

Someone placing a first order might wonder whether they need a contract. Someone receiving a shipment might just want the stock page. The same button beside the page title should let them follow the arrows or search for “stock.” Closing the map should leave the form exactly as they left it.

## People and success criteria

| Person | Successful outcome |
| --- | --- |
| First-time visitor | Identify the current step, follow a branch and open a destination |
| Returning user | Find a familiar alias and press Enter |
| Touch user | Select steps without relying on hover or horizontal page scrolling |
| Designer | Compare colors, spacing and line styles with live controls |
| Developer | Integrate existing routes and access checks through props and callbacks |
| Local agent user | Ask for “stock” and find the receiving page, both incoming paths and any available tool |

## Requirements and acceptance

P0 items are essential to completing the task. P1 items help teams adapt the component to their apps. Try these in [Storybook](storybook.md) or the standalone demos.

| ID | Priority | Observable behavior |
| --- | --- | --- |
| F01 | P0 | Only the trigger occupies space when closed. Opening and canceling preserve input and scroll |
| F02 | P0 | Click opens immediately. Hover waits and cancels on exit. Touch requires a tap |
| F03 | P0 | Escape, close, backdrop and empty canvas dismiss the dialog and restore focus |
| F04 | P0 | Maps support sequences, branches, joins, self-loops and independent steps. Long conditions wrap. A self-loop keeps its arrow and condition when permissions leave a single step |
| F05 | P0 | Choose a step once to open a link or run a callback. Cancel to keep the map open |
| F06 | P0 | Current position and highlighted selection differ. Search covers names, descriptions and aliases |
| F07 | P0 | Hidden steps leave no visible connections. Disabled steps explain why and are skipped |
| F08 | P0 | Tab stays in the dialog. Arrows move between steps. Enter confirms composed text before it can open a step |
| F09 | P0 | Narrow screens show a vertical map or a list with the previous steps. Long labels wrap |
| F10 | P1 | Themes, spacing, lines, radius, fonts and part styles vary per instance |
| F11 | P1 | Custom buttons, steps and footers still work with the keyboard and a screen reader |
| F12 | P1 | English and Chinese controls, custom strings and count formats are available |
| F13 | P1 | People can tell an empty map from an empty search or a locked step. Enter opens only an available match |
| F14 | P1 | Storybook controls, events, accessibility review and an installable typed package are available |
| F15 | P0 | Schema and compiler reject invalid documents and report field paths |
| F16 | P0 | Retry works for both loading modes. A late response from a previous request leaves the new map intact |
| F17 | P0 | CLI emits TS, ESM and JSON and fails with a nonzero exit on invalid input |
| F18 | P0 | Runtime and precompiled graphs match. Static output needs no fetch. Studio and CLI TypeScript exports agree |
| F19 | P0 | Inline and dialog maps follow the same links and find the same steps. The inline map leaves focus on the page |
| F20 | P0 | Modules can reuse step IDs. Links between modules go in the main map. Size limits apply to the whole map |
| F21 | P0 | Build a blank workflow and edit links. Reuse or update modules in a new draft. Zoom and preview choices stay out of exported files |
| F22 | P0 | A new project can import components, styles, types, CLI and schema from the package |
| F23 | P0 | [Local AI navigation](local-agents.md) finds visible neighbors and conditions by ID or alias. Hidden links disappear. Disabled steps omit routes and tools. Studio and CLI guides match in the same language |
| F24 | P0 | With wrapping on, the seven steps of [File delivery](../../examples/dsl/delivery.flow.json) fit a 960 × 360 inline slot in English and Chinese without internal scrolling. Resizing preserves font sizes, branches, joins, self-loops, arrow direction and conditions |
| F25 | P0 | A wrapped map can exceed its target but stays within its limit, including controls. If it cannot fit, it shows a notice. Inline maps offer the full workflow in a separate dialog and reflow when space becomes available |

## Data ownership

Your app decides who can open each page, which steps are complete and when to prompt about a draft. Opening a review page leaves the purchase pending until someone approves it. Filter private data on the server because people can still read hidden steps in a downloaded file. Keep the [workflow file](DSL.md) to plain data.

## Regression checks

Check 320, 390, 1024 and 1440 pixel viewports, short screens, light and dark modes, reduced motion, long labels and keyboard input. Compare the dialog and inline versions. Save a draft, cancel a selection and return to verify it. Confirm the CLI and browser agree on the same source. Validate both registries with React 18.2 and 19.
