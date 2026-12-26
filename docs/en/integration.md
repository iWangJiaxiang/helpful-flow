# App integration

## 1. Start from the current page

Build a small map for one task. Derive the current step from the page or record you already have. The same data can power a button in a title bar and a persistent help section.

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
  return <HelpfulFlow locale="en" title="Purchase to receipt"
    nodes={nodes} edges={edges} currentId={page} navigate={push} />;
}
```

Use `hidden` for presentation and `disabledReason` to explain a visible restriction. Filter sensitive information before it reaches the browser. Supply a fresh array when data changes.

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
        onSelect={() => !dirty || window.confirm("Leave this draft?")} />
    </>
  );
}
```

For asynchronous confirmation, return `false` immediately, remember the pending destination and let the host close and navigate after confirmation. Handle browser Back, opening a new tab and page unload in your existing route guards.

## 3. Keep existing navigation working

- A regular same-window link can use `navigate(href, node)`. Modified clicks and new tabs retain browser behavior. For actions without a link, handle `onSelect` by ID.
- Restrict untrusted configuration to a known set of destinations. Validate permissions on every destination. See [AI integration](AI.md).
- Give the global shortcut to one instance per page. If a command palette already owns it, let that palette control `open`.
- With Next.js App Router, define event handlers and icons in a client component. Only send serializable data across the server boundary. Import the stylesheet once.

## 4. Languages and custom search

Set `locale` from the host. The component defaults to Chinese. English examples pass `locale="en"` explicitly. Translate node text in your own catalog and provide `labels` for custom controls or other languages.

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

Keep stable IDs and routes. Represent explicit edges as `source` and `target`, preserve branch conditions and set `edges={[]}` for parallel choices. Compare the old and new paths under real roles. Move repeatable sections into [modules](modules.md) after the behavior matches. See the [migration table](changelog.md#migrating-to-helpfulflow).
