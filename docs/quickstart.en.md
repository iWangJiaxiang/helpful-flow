# Quick start

HelpfulFlow connects the pages in your React app with a searchable flowchart. People can follow the arrows or jump straight to a page. [Local AI agents](en/local-agents.md) can use the same map to find a feature, its previous steps and the available choices.

Your draft is ready. Choose **Edit by hand** or **Polish with AI**, then **Publish**. Watch the **Current** badge move as you go.

<!-- live-flow -->

## Try it

A delivery has arrived. Where do you log it? Open the [purchase demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en), type `stock` and press **Enter**. You’ll land on **Receive goods**. Press **Ctrl+K** or **⌘+K** to see where that page fits in the workflow.

## Install

Install matching versions of React and React DOM. HelpfulFlow supports 18.x from 18.2 onward and 19.x.

```sh
npm install helpful-flow
```

This example adds a **Workflow** button next to the page title. Import the stylesheet once in your app. Set `currentId` to the step for the current page and replace each `href` with a route in your app.

```tsx
import { HelpfulFlow, type FlowNode } from "helpful-flow";
import "helpful-flow/styles.css";

const steps: FlowNode[] = [
  { id: "draft", label: "Draft", href: "/draft" },
  { id: "review", label: "Review", href: "/review" },
  { id: "publish", label: "Publish", href: "/publish", keywords: ["go live"] },
];

export function PageTitle() {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <h1>Review</h1>
      <HelpfulFlow locale="en" title="Publishing" nodes={steps} currentId="review" />
    </header>
  );
}
```

Try searching for `go live`. The `keywords` on **Publish** help people find the page in their own words.

Steps connect in order by default. Use `edges={[]}` to show independent steps. To see how to draw a branch, open the **Code** tab above the first example.

If your router uses `push`, pass `navigate={(href) => push(href)}`. If someone has unsaved edits, return `false` synchronously from `onSelect` to keep the map open while you ask whether to leave. See [App integration](en/integration.md) and the [API reference](en/API.md).

## Workflow DSL v1

If you’d like to edit the map separately from the React component, save the steps and links in a JSON file. In [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=en), open the workflow menu at the top left. Choose **Purchasing** to follow along or **New workflow** to draw your own map.

Choose **Get code → Workflow JSON → Download** before refreshing. Save `workflow.flow.json` as `flows/purchase.flow.json` for the commands below. You can also start with the [purchase example](../examples/dsl/purchase.flow.json).

- To load the file when someone first opens the map, serve it at `/flows/purchase.flow.json` and use `<RemoteHelpfulFlow locale="en" src="/flows/purchase.flow.json" />` from `helpful-flow/remote`. Set `preload` to fetch it when the component mounts.
- If your app already fetches the file, pass the JSON to `compileFlow` from `helpful-flow/dsl`. To fetch and compile in one call, use `loadFlow`.
- To build the file into your app, run these commands and pass the generated default export to `HelpfulFlow` as props.

```sh
npx --no-install helpful-flow check flows/purchase.flow.json
npx --no-install helpful-flow compile flows/purchase.flow.json -o src/generated/purchase.ts
```

[JSON format](en/DSL.md) · [Schema](../schema/flow-v1.schema.json) · [Migration from earlier versions](en/changelog.md#migrating-to-helpfulflow)

## Give a local agent a workflow guide

[Watch Codex receive a delivery](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=en&mode=codex). A fresh session got one request to receive 12 boxes for PO-1024. See how it found the purchasing map, recovered from a search that returned no matches, checked the contract and verified stock after posting.

In Studio, open the writing example and choose **AI navigation → Find a step**. Search for `manualedit` to find **Edit by hand**. You’ll see **Generate draft** before it and **Publish article** after it. Switch to **Workflow guide** and download `llms.txt` to [give your own map to a local agent](en/local-agents.md).

## Inline navigation and reusable modules

Use `InlineHelpfulFlow` to keep the map visible while someone reads a guide. It shares the dialog’s stylesheet, search and navigation. Set `showHeader={false}` if the page already has a heading.

When two workflows share a set of steps, you can edit that part once. In Studio, export it as `.module.json`, import it into the other workflow and connect it under **Next steps**. To share just the colors and spacing, use **Save style** and import the resulting `.appearance.json` file.

[Learn to use the map](en/guide.md) · [Reuse steps and styles](en/modules.md) · [Map a task with a coding assistant](en/AI.md)
