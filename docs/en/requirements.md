# HelpfulFlow requirements · 0.3

## Goals

Occasional users need to see prerequisites and choices. Frequent users need a fast path to a familiar page. Place a small entry beside the page heading so a person can open the workflow and choose a destination without displacing the form or losing a draft.

## People and success criteria

| Person | Successful outcome |
| --- | --- |
| First-time visitor | Identify the current step, follow a branch and open a destination |
| Returning user | Find a familiar alias and press Enter |
| Touch user | Select steps without relying on hover or horizontal page scrolling |
| Designer | Compare colors, spacing and line styles with live controls |
| Developer | Integrate existing routes and access checks through props and callbacks |

## Requirements and acceptance

P0 covers the core path. P1 covers extension points and reuse. Inspect the corresponding [Storybook scenarios](storybook.md) and standalone demos.

| ID | Priority | Observable behavior |
| --- | --- | --- |
| F01 | P0 | Only the trigger occupies space when closed. Opening and canceling preserve input and scroll |
| F02 | P0 | Click opens immediately. Hover waits and cancels on exit. Touch requires a tap |
| F03 | P0 | Escape, close, backdrop and empty canvas dismiss the dialog and restore focus |
| F04 | P0 | Sequential, branching, joining and independent steps have readable conditions |
| F05 | P0 | A single selection uses a link, router or callback. Cancellation keeps the panel open |
| F06 | P0 | Current position and highlighted selection differ. Search covers names, descriptions and aliases |
| F07 | P0 | Hidden steps leave no visible connections. Disabled steps explain why and are skipped |
| F08 | P0 | Keyboard traversal, selection, dialog focus containment and input composition work together |
| F09 | P0 | Narrow layouts reflow or use a list with predecessor information. Long content is measured |
| F10 | P1 | Themes, spacing, lines, radius, fonts and part styles vary per instance |
| F11 | P1 | External triggers and custom node and footer content retain native semantics |
| F12 | P1 | English and Chinese controls, custom strings and count formats are available |
| F13 | P1 | Empty, unmatched and unavailable states stay distinct. No fallback action fires |
| F14 | P1 | Storybook controls, events, accessibility review and an installable typed package are available |
| F15 | P0 | Schema and compiler reject invalid documents and report field paths |
| F16 | P0 | On-demand and preloaded requests can recover. Obsolete responses cannot replace a new graph |
| F17 | P0 | CLI emits TS, ESM and JSON and fails with a nonzero exit on invalid input |
| F18 | P0 | Runtime and precompiled graphs match. Static output needs no fetch. Studio and CLI TypeScript exports agree |
| F19 | P0 | Inline and dialog maps share activation rules, search and state. Inline rendering preserves page focus |
| F20 | P0 | Modules use local IDs, explicit bridges and global limits. Styles travel separately |
| F21 | P0 | Build a blank workflow and edit links. Reuse or update modules in a new draft. Zoom and selection stay transient |
| F22 | P0 | An independent consumer can import components, styles, types, CLI and schema from the package |

## Data ownership

The application provides trusted URLs, access rules, completion flags, navigation and draft protection. HelpfulFlow handles presentation and selection. Hidden flags affect rendering only. Avoid distributing protected content to unauthorized clients. Store only serializable data in the [DSL](DSL.md).

## Regression checks

Check 320, 390, 1024 and 1440 pixel viewports, short screens, light and dark modes, reduced motion, long labels and keyboard input. Compare the dialog and inline versions. Save a draft, cancel a selection and return to verify it. Confirm the CLI and browser agree on the same source. Validate both registries with React 18.2 and 19.
