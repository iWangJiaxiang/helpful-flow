# App integration

## 1. Start from the current page

Start with one task, such as receiving a purchase. Here the map links the request, review and stock pages. Use the current page to set `currentId` and call your router’s `push` function with the URL.

```tsx
import { HelpfulFlow, type FlowNode, type FlowEdge } from "helpful-flow";
import "helpful-flow/styles.css";

type Destination = { section: "forms" | "orders" | "stock" };
const nodes: FlowNode<Destination>[] = [
  { id: "request", label: "Request", href: "/request", data: { section: "forms" } },
  { id: "review", label: "Review", href: "/review", data: { section: "orders" } },
  { id: "receive", label: "Receive goods", href: "/stock", keywords: ["stock"],
    data: { section: "stock" } },
];
const edges: FlowEdge[] = [
  { source: "request", target: "review" },
  { source: "review", target: "receive", label: "Approved" },
];

export function ReviewFlow({ page, push }: {
  page: string;
  push: (href: string) => void;
}) {
  return <HelpfulFlow locale="en" title="Purchasing"
    nodes={nodes} edges={edges} currentId={page} navigate={(href) => push(href)} />;
}
```

If a step is unavailable, set `disabled` and explain why in `disabledReason`. Use `hidden` to leave it off the map. Filter sensitive data on the server before sending it to the browser. Pass a new array when the steps change.

## 2. Control the dialog and protect drafts

```tsx
import { useState } from "react";
import { HelpfulFlow, type FlowNode } from "helpful-flow";

export function EditorFlow({ dirty, steps }: { dirty: boolean; steps: FlowNode[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Go to step</button>
      <HelpfulFlow locale="en" title="Editing" nodes={steps} trigger={false}
        open={open} onOpenChange={setOpen}
        onSelect={() => !dirty || window.confirm("Leave without saving this draft?")} />
    </>
  );
}
```

If your confirmation dialog takes time, return `false` right away and save the selected step. Once the user confirms, close the map and open that page. Keep your app’s existing checks for Back, opening a new tab and leaving the page.

## 3. Keep existing navigation working

- A regular same-window link can use `navigate(href, node)`. Modified clicks and new tabs retain browser behavior. For actions without a link, handle `onSelect` by ID.
- When the map comes from a user or AI, look up each step ID in your own route table. Check access on the server for each request. See [Map a task with AI](AI.md).
- Give the global shortcut to one instance per page. If a command palette already owns it, let that palette control `open`.
- With Next.js App Router, define event handlers and icons in a client component. Only send serializable data across the server boundary. Import the stylesheet once.

## 4. Languages and custom search

The component defaults to Chinese. Pass `locale="en"` for English or use your app’s language setting. Translate the title, steps and branch labels in your app. Use `labels` to change the built-in controls or add another language.

```tsx
import { HelpfulFlow, matchesNode, type FlowNode } from "helpful-flow";

export function FindStep({ nodes }: { nodes: FlowNode[] }) {
  return <HelpfulFlow title="Publishing" locale="en" nodes={nodes}
    labels={{ trigger: "Where next?" }}
    filter={(node, query) =>
      matchesNode(node, query) || node.id.toLowerCase().includes(query.toLowerCase())
    } />;
}
```

## 5. Migrate a diagram

Keep the old IDs and routes. For each arrow, copy the two step IDs into `source` and `target`. Keep the branch conditions and use `edges={[]}` for independent choices. Try the same routes with different roles before moving shared steps into [modules](modules.md). See the [migration table](changelog.md#migrating-to-helpfulflow).
