# HelpfulFlow

**English** · [简体中文](https://github.com/iWangJiaxiang/helpful-flow/blob/master/README.zh-CN.md)

[![npm version](https://img.shields.io/npm/v/helpful-flow?color=cb3837)](https://www.npmjs.com/package/helpful-flow)
[![React 18.2 and 19](https://img.shields.io/badge/React-18.2%20%7C%2019-087ea4)](https://helpful-flow.jiaxiang.wang/en/)
[![HelpfulFlow CI](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/check.yml/badge.svg?branch=master)](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/check.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-168461)](https://github.com/iWangJiaxiang/helpful-flow/blob/master/LICENSE)

**Give users a searchable flowchart inside your React app.** New users can follow a branching workflow from the current step. Returning users can type a familiar term and press Enter to open the right page.

**[Try the live demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en)** · [Build a flow in Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=en) · [Developer guide](https://helpful-flow.jiaxiang.wang/en/) · [Offline demos](https://github.com/iWangJiaxiang/helpful-flow/releases/latest)

[![A purchase starts with a request. Review is the current step. Direct orders and contract orders both lead to Receive goods. Open the interactive demo.](https://helpful-flow.jiaxiang.wang/docs/assets/workflow-en.png)](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en)

In the demo, follow either branch from **Review**. Already know the task? Type `stock` and press **Enter** to jump to **Receive goods**. Press **Ctrl K** or **⌘ K** to reopen the map from the new page.

## Add a workflow to a React page

```sh
npm install helpful-flow
```

Paste this component into a React 18.2 or 19 app. Open **Workflow**, choose a step, then reopen it to see the current position move. The example runs without a router.

```tsx
"use client";

import { useState } from "react";
import { HelpfulFlow } from "helpful-flow";
import "helpful-flow/styles.css";

const draft = { id: "draft", label: "Draft" };
const steps = [
  draft,
  { id: "review", label: "Review" },
  { id: "publish", label: "Publish", keywords: ["release", "ship"] },
];

export function ArticleHeader() {
  const [current, setCurrent] = useState(draft);

  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <h1>{current.label}</h1>
      <HelpfulFlow
        locale="en"
        title="Publish an article"
        nodes={steps}
        currentId={current.id}
        onSelect={setCurrent}
      />
    </header>
  );
}
```

For real navigation, add an `href` to each step, derive `currentId` from the active route, and remove the local state and `onSelect`. Use `navigate` for client-side routing. Your app decides who has access and when a task is complete.

### Install from GitHub Packages

Most projects only need the npm command above. For teams using [GitHub Packages](https://github.com/iWangJiaxiang/helpful-flow/packages), authenticate with [package read access](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry) and add this line to your project's `.npmrc`.

```ini
@iwangjiaxiang:registry=https://npm.pkg.github.com
```

```sh
npm install @iwangjiaxiang/helpful-flow
```

Use `@iwangjiaxiang/helpful-flow` for the components and `@iwangjiaxiang/helpful-flow/styles.css` for CSS. The same scope applies to `/remote` and `/dsl`. The CLI command remains `helpful-flow`. Install one distribution per app.

## Where it fits

| Your users need to… | Start with | Example |
| --- | --- | --- |
| Find a destination without leaving a form | `HelpfulFlow` beside the page title | [Purchasing and approvals](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en) |
| Keep a guide visible while they work | `InlineHelpfulFlow` on a help or onboarding page | [Writing with AI](https://helpful-flow.jiaxiang.wang/en/) |
| See steps maintained in a separate JSON file | `RemoteHelpfulFlow` from `helpful-flow/remote` | [Load a flow on first open](https://helpful-flow.jiaxiang.wang/en/#workflow-dsl-v1) |

By default, steps connect in order. Pass `edges` to show decisions and joins, or `edges={[]}` for independent destinations. On narrow screens, the map can switch to a vertical layout or a list with the same connections.

## Build a flow once and reuse it

Open [HelpfulFlow Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=en) and choose a branch in the writing example. Edit a step under **Content**, change the theme under **Style**, then open **Get code** to copy a React component. Studio runs in your browser. Save your draft before refreshing.

- **Share a workflow** with a [`.flow.json` file](https://helpful-flow.jiaxiang.wang/en/examples/dsl/creation.flow.json). Keep the editable source alongside your code.
- **Reuse a group of steps** by importing a [`.module.json` file](https://helpful-flow.jiaxiang.wang/en/examples/dsl/archive.module.json) into another flow.
- **Apply the same brand** with a [`.appearance.json` file](https://helpful-flow.jiaxiang.wang/en/examples/dsl/forest.appearance.json). The steps and routes stay intact.

Save the workflow as `article.flow.json` and validate it before shipping. The CLI can also generate typed props at build time.

```sh
npx --no-install helpful-flow check article.flow.json
npx --no-install helpful-flow compile article.flow.json -o article.ts
```

## Building with an AI coding assistant?

Give it one task your users struggle to find. Here's a prompt you can paste into your project.

```text
Map the path from drafting an article to publishing it in this React app.
Inspect the actual routes, page titles, role checks and unsaved-change guards.
List the source file for each step. Flag any missing destination instead of guessing.
Add a HelpfulFlow button beside the page title and import helpful-flow/styles.css.
Use the active route for currentId and the existing router for navigation.
Show branches where users have a choice. Add search terms they would actually type.
Verify keyboard navigation, Back, permissions and draft recovery.
```

[English guide](https://helpful-flow.jiaxiang.wang/en/) · [API reference](https://helpful-flow.jiaxiang.wang/en/api/) · [TypeScript definitions](https://github.com/iWangJiaxiang/helpful-flow/blob/master/src/types.ts) · [Changelog](https://helpful-flow.jiaxiang.wang/en/changelog/)

## Contribute

Run `npm ci` and `npm run dev` from a checkout with Node.js 24 and npm 11. Use `npm run storybook` to explore component states and `npm run check` before submitting changes.

[Share a workflow you need](https://github.com/iWangJiaxiang/helpful-flow/issues/new?template=feature.yml) · [Report a bug](https://github.com/iWangJiaxiang/helpful-flow/issues/new?template=bug.yml) · [Contributing](https://github.com/iWangJiaxiang/helpful-flow/blob/master/CONTRIBUTING.md)

© 2026 Jiaxiang Wang 王嘉祥 · [MIT](https://github.com/iWangJiaxiang/helpful-flow/blob/master/LICENSE)
