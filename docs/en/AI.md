# Map an existing app with AI

Already have a workflow? See [local AI navigation](local-agents.md) to let agents find pages and use your app’s tools.

## Start with a question

“I’ve finished writing. Where do I publish?” Ask your coding assistant to find the editor, publishing page and publication history in your project. Put pages people can open on the map. Mention background work, such as autosave, in a description.

| Look at | What to put on the map | How to check it |
| --- | --- | --- |
| Routes and page titles | A short label such as “Edit article” | Go back, go forward and refresh. Does Current follow the page? |
| Form hints | One sentence about what you can do there | Can you pick the right page from the description? |
| Choices and permissions | A branch label or a reason a step is unavailable | Try another role |
| Words your readers use | “Go live” as an alias for “Publish” | Search for “go live” |
| The article record | `done` or `warning` when the record warrants it | Opening the publishing page leaves a draft marked as a draft |

## Give your coding assistant this task

Change the task, branches, search terms and filename to fit your app.

```text
How does a writer publish an article in this React app? Start in the editor.
Find the pages, routes and permission checks for each step. List the source files.
Leave out pages you can’t locate and tell me what to check.

Save the map as article.flow.json in HelpfulFlow DSL v1.
Use stable IDs and the same names people see on the pages.
If writers can publish directly or request a review, show both paths.
Add “go live” to the search terms for Publish. Use a fictional article.
Choosing a step should open a page. Keep the final Publish action on its form.
Run npx --no-install helpful-flow check article.flow.json and fix any errors.

Add HelpfulFlow beside the title and import helpful-flow/styles.css once.
Use our router, translations, styles and draft prompts. Set currentId from the route.
Try the map as an author and a reader. Go back to the editor and check the draft.
Tell me which files changed, what you tried and which pages still need a look.
```

## Look up pages by step ID

`compileFlow` checks the file format and the links between steps. Your app knows where `publish` should lead. In this example, `routes` lists the pages the signed-in user can open. For each step ID, the code looks up the name, description, URL and search terms in that table. Add `keywords: ["go live"]` to the `publish` entry in `routes` so the alias works in your app. Steps missing from the table disappear from the map.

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

If you catch a `FlowDslError`, use its `path` to find the field to fix. Keep the last working map available. Reload the route table when someone switches accounts or teams. Check permissions on the server for each request.

## Try the map in your app

1. Import the file into [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=en) and follow both branches. Compare each choice with the page in the app.
2. Open the map from the editor. Choose a page, go back and check the draft and filters.
3. Repeat as a reader. If the route table leaves out the publishing page, a search for “go live” should leave it out too.
4. Try the longest label on a phone. On a keyboard, use the arrow keys, Enter and Escape.
5. Rename a step ID in a copy and run the CLI again. Check that it points to the broken link. See [App integration](integration.md).
