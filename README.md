# HelpfulFlow

**English** · [简体中文](https://github.com/iWangJiaxiang/helpful-flow/blob/master/README.zh-CN.md)

[![npm version](https://img.shields.io/npm/v/helpful-flow?color=cb3837)](https://www.npmjs.com/package/helpful-flow)
[![React 18.2 and 19](https://img.shields.io/badge/React-18.2%20%7C%2019-087ea4)](https://helpful-flow.jiaxiang.wang/en/)
[![HelpfulFlow CI](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/check.yml/badge.svg?branch=master)](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/check.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-168461)](https://github.com/iWangJiaxiang/helpful-flow/blob/master/LICENSE)

**HelpfulFlow connects the pages in your React app with a searchable flowchart.** People can follow the arrows or search for a familiar word to open a page. A local AI agent can read the same map to find a feature, check what needs to happen first and see where to look for the result.

**[Try the live demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en)** · [Build a flow in Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=en) · [Developer guide](https://helpful-flow.jiaxiang.wang/en/) · [Offline demos](https://helpful-flow.jiaxiang.wang/en/guide/#common-questions) · [Releases](https://github.com/iWangJiaxiang/helpful-flow/releases/latest)

[![A purchase starts with a request. Review is the current step. Direct orders and contract orders both lead to Receive goods. Open the interactive demo.](https://helpful-flow.jiaxiang.wang/docs/assets/workflow-en.png)](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en)

A delivery just arrived. You remember the word “stock,” but the page is called **Receive goods**. Type `stock` in the demo and press **Enter**. Press **Ctrl+K** or **⌘+K** to reopen the map and see how both kinds of purchase lead to that page.

## Add a workflow to a React page

```sh
npm install helpful-flow
```

Try this example in a React 18.2 or 19 app. Open **Workflow** and choose **Review**. The title changes. Open the map again to see the **Current** badge move. This example uses local state, so it works without a router.

```tsx
"use client";

import { useState } from "react";
import { HelpfulFlow } from "helpful-flow";
import "helpful-flow/styles.css";

const draft = { id: "draft", label: "Draft" };
const steps = [
  draft,
  { id: "review", label: "Review" },
  { id: "publish", label: "Publish", keywords: ["release", "go live"] },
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

To open pages in your app, give each step an `href` and set `currentId` from the active route. You can then remove the local state and `onSelect`. Use `navigate` to call your router. See [App integration](https://helpful-flow.jiaxiang.wang/en/integration/) for drafts and permissions.

### Install from GitHub Packages

If your team installs from [GitHub Packages](https://github.com/iWangJiaxiang/helpful-flow/packages), sign in with [read access](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry) and add this line to your project’s `.npmrc`.

```ini
@iwangjiaxiang:registry=https://npm.pkg.github.com
```

```sh
npm install @iwangjiaxiang/helpful-flow
```

Use `@iwangjiaxiang/helpful-flow` for the components and `@iwangjiaxiang/helpful-flow/styles.css` for CSS. The same scope applies to `/remote`, `/dsl` and `/agent`. The CLI command remains `helpful-flow`. Use one package per app.

## Where it fits

| Your users need to… | Start with | Example |
| --- | --- | --- |
| Check what comes after a form | `HelpfulFlow` beside the page title | [Purchasing and approvals](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en) |
| Keep a guide visible while they work | `InlineHelpfulFlow` on a help or onboarding page | [Writing with AI](https://helpful-flow.jiaxiang.wang/en/) |
| See steps maintained in a separate JSON file | `RemoteHelpfulFlow` from `helpful-flow/remote` | [Load a flow on first open](https://helpful-flow.jiaxiang.wang/en/#workflow-dsl-v1) |
| Ask a local agent where a feature fits | `helpful-flow agent` or `helpful-flow/agent` | [Local workflow guide and tool lookup](https://helpful-flow.jiaxiang.wang/en/local-agents/) |

Steps connect in order by default. Use `edges` to show where paths split or meet, or `edges={[]}` to keep steps separate. On small screens the same map can run vertically or switch to a list.

For a long workflow, use `<InlineHelpfulFlow {...flow} layout="wrap" targetHeight={300} maxHeight={360} />`. The map aims for 300px and stays within 360px including controls. It adjusts widths, spacing and row breaks while keeping the text size and full conditions. If space runs out, choose **Open full workflow**. Omit `maxHeight` to let the map grow. Try [File delivery](https://helpful-flow.jiaxiang.wang/en/examples/dsl/delivery.flow.json) or see [layout details](https://helpful-flow.jiaxiang.wang/en/api/#fit-a-long-map-into-a-fixed-width).

To show a retry, use the same step ID for `source` and `target`, or for `from` and `to` in [workflow JSON](https://helpful-flow.jiaxiang.wang/en/examples/dsl/retry.flow.json). The return arrow stays visible even when only that step is available. Long conditions wrap so readers can see the full text.

## Build a flow once and reuse it

In [HelpfulFlow Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=en), try both editing paths in the writing example. Under **Content**, rename a step and choose **Apply changes**. Under **Style**, change the accent color. Choose **Get code → Dialog → Copy** to copy the React component.

- **Save your draft before refreshing.** Choose **Get code → Workflow JSON → Download**. Keep the editable [`.flow.json` file](https://helpful-flow.jiaxiang.wang/en/examples/dsl/creation.flow.json) alongside your code.
- **Reuse a group of steps** by importing a [`.module.json` file](https://helpful-flow.jiaxiang.wang/en/examples/dsl/archive.module.json) into another flow.
- **Share colors and spacing** with a [`.appearance.json` file](https://helpful-flow.jiaxiang.wang/en/examples/dsl/forest.appearance.json). The steps and routes stay intact.

Save the workflow as `article.flow.json`. The first command checks the file. The second generates TypeScript props you can import into your app.

```sh
npx --no-install helpful-flow check article.flow.json
npx --no-install helpful-flow compile article.flow.json -o article.ts
```

## Give a local agent the workflow

“Where do I record a delivery?” only calls for directions. “Please receive the 12 boxes for PO-1024” calls for a few more checks. Was the order approved? How many boxes were due? Has someone already received them?

[Watch a fresh Codex session receive a delivery](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=en&mode=codex). We sent a single request without naming a file or command. Codex found the catalog and the purchasing map. Its first search returned no matches, so it tried the step ID `receive`. It checked the contract and box count, posted one receipt, then verified that stock rose from 36 to 48 boxes.

At step 4 you can retry the original Chinese phrase with today’s search. It now matches an alias and part of the step name together. You can also [try an order in the browser](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=en) or [create a local warehouse for Codex](https://helpful-flow.jiaxiang.wang/en/local-agents/). All orders and balances are fictional.

To see what the agent can read, choose **Purchasing → AI navigation → Find a step** in Studio and search for `stock`. Both direct and contract orders lead to **Receive goods** at `/stock`. Choose **Workflow guide** to download `llms.txt` and add its path to your project’s agent instructions.

With HelpfulFlow 0.4.0 or later, save the [purchase example](https://helpful-flow.jiaxiang.wang/en/examples/dsl/purchase.flow.json) as `purchase.flow.json` and query it from your project directory.

```sh
npx --no-install helpful-flow agent purchase.flow.json --query stock
npx --no-install helpful-flow agent purchase.flow.json --id review
```

These commands only read the workflow. The purchasing system handles the form, checks permissions and records the delivery.

## Building with an AI coding assistant?

To map another task, change the example pages, branches and search terms in this prompt. The [full walkthrough](https://helpful-flow.jiaxiang.wang/en/ai/) shows how to match each step to a page in your app.

```text
Show how to get from a draft to a published article in this React app.
Match each step to an existing page and route. List any gaps for me to check.
Add HelpfulFlow beside the title and import helpful-flow/styles.css once.
Set currentId from the route and use our router to open pages.
If authors can publish or request a review, show both paths. A search for “go live” should find the Publish page.
Use the existing permission checks and draft prompts.
Try it with the keyboard, then use Back and check that the draft is still there.

```

[English guide](https://helpful-flow.jiaxiang.wang/en/) · [API reference](https://helpful-flow.jiaxiang.wang/en/api/) · [TypeScript definitions](https://github.com/iWangJiaxiang/helpful-flow/blob/master/src/types.ts) · [Changelog](https://helpful-flow.jiaxiang.wang/en/changelog/)

## Contribute

Run `npm ci` and `npm run dev` from a checkout with Node.js 24 and npm 11. Use `npm run storybook` to explore component states and `npm run check` before submitting changes.

[Share a workflow you need](https://github.com/iWangJiaxiang/helpful-flow/issues/new?template=feature.yml) · [Report a bug](https://github.com/iWangJiaxiang/helpful-flow/issues/new?template=bug.yml) · [Contributing](https://github.com/iWangJiaxiang/helpful-flow/blob/master/CONTRIBUTING.md)

© 2026 Jiaxiang Wang 王嘉祥 · [MIT](https://github.com/iWangJiaxiang/helpful-flow/blob/master/LICENSE)
