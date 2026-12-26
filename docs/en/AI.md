# Map an existing app with AI

Start with one task a person wants to finish. In a writing app, the path from a topic to a published article might span a brief, an editor and a publishing log. Check what users can open, which actions run in the background and which require another role.

## Find evidence in your product

| Evidence | Map it to | Check |
| --- | --- | --- |
| Routes and page titles | A short action such as “Edit article” | Back, forward and refresh restore the current step |
| Form hints and empty states | A one-line description | The user can tell whether to visit |
| Choices and access checks | Branch labels or a disabled reason | Restricted details never reach unauthorized users |
| Terms already used in the product | Search aliases such as “rewrite” | A familiar word finds the intended step |
| Record state | `done` or `warning` | Moving between pages alone never marks work complete |

## Give your coding assistant this task

```text
Inspect the routes, pages, permission checks and unsaved-change guards in this app.
Choose one frequent task. List its entry points, prerequisites, choices and visible outcomes.
Cite the real route or component for every destination. Leave uncertain URLs out and list what to confirm.
Write a HelpfulFlow DSL v1 .flow.json with four to seven steps where possible.
Use stable IDs, short labels and one sentence per step. Omit paths for a sequence.
Use [] for independent items. Label branches. Keep reusable stages in modules and
connect them explicitly with qualified IDs at the top level.
Exclude scripts, HTML, CSS, permission expressions and actions that submit data.
Use fictional data. Keep secrets, personal information and actual order IDs out.
Run npx --no-install helpful-flow check workflow.flow.json and resolve all errors.
Place HelpfulFlow next to the existing title. Use InlineHelpfulFlow for a persistent guide.
Reuse the router, language and design tokens. Bind currentId to the page.
Check Back, disabled steps and unsaved drafts. Report what changed, what you tested
and which business rules still need an owner to confirm them.
```

## Connect trusted destinations

The compiler checks shape, references and link syntax. Your application knows which pages the user may access. Keep the approved names and destinations in a local lookup. Review the meaning of branches before publishing.

```tsx
import { HelpfulFlow, type FlowNode } from "helpful-flow";
import { compileFlow } from "helpful-flow/dsl";
import "helpful-flow/styles.css";

type Route = Pick<FlowNode, "label" | "description" | "href" | "keywords">;

export function buildGuide(input: unknown, routes: ReadonlyMap<string, Route>) {
  const graph = compileFlow(input);
  const nodes = graph.nodes.flatMap(({ id, hidden }) => {
    const route = routes.get(id);
    if (!route || hidden) return [];
    return [{ id, ...route }];
  });
  return { nodes, edges: graph.edges };
}

export function WritingGuide({ page, guide }: {
  page: string;
  guide: ReturnType<typeof buildGuide>;
}) {
  return <HelpfulFlow locale="en" title="Publish an article" {...guide} currentId={page} />;
}
```

## Verify a real path

Open [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html), import the draft and trace both branches. Follow the same route in the app with a normal account and a restricted account. Confirm the destination, current badge, Back behavior, keyboard focus and draft recovery. Check a phone viewport and the longest translated labels. Keep authorization on the server. See [App integration](integration.md).
