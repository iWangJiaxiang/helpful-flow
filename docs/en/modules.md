# Reusable modules and styles

Suppose your team archives both articles and course notes. Save the steps for collecting and filing the work as a module. You can then add them to either workflow. If all you need is the same color scheme, save a style file.

## Start from a blank workflow

In [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html), open the workflow menu and choose **New workflow**. Enter a name and decide whether to keep the current style. Under **Content**, add a step named “Write draft” with module ID `write` and step ID `draft`. Add another step named “Review” and connect it from the draft. A new module ID starts a new group.

## Walk through it in Studio

1. In the Studio menu, choose **AI writing workflow** or import the [writing example](../../examples/dsl/creation.flow.json). Follow each branch. To change the starting position, select a step, open **Content**, check **Set as default step** and choose **Apply changes**.
2. Save the [archive module](../../examples/dsl/archive.module.json) as `archive.module.json`. Choose **Import** and select the file. Studio opens a new draft and keeps your original map.
3. Select **Publish article**. Under **Next steps**, connect it to **Collect assets**. Check that both editing branches can reach the archive.
4. In **Style**, change the accent and choose **Save style**. Import the resulting `.appearance.json` into another workflow. Compare with the [forest style](../../examples/dsl/forest.appearance.json).
5. Choose **Get code → Workflow JSON → Download**. Reimport the file and confirm the modules, initial step and links. Keep this file for future edits. The compiled version combines the modules into one list of steps.

## Conflicts and updates

If the map already has an `edit` module, give the imported copy a fresh ID to keep both. To update an existing module, choose **Replace in a new draft**. Suppose a link points to `edit:manual` and the new module has renamed `manual`. Studio shows you the broken reference. Restore the step ID or update the link first. Check the starting step too. Your original map stays in the menu.

## Conventions

- Use either `steps` or `modules`. IDs are local inside a module. Module IDs must be unique and contain no colon. A fully qualified ID such as `write:draft` must fit 64 characters.
- Omit a module’s `paths` to connect adjacent steps. Use `[]` for independent entries. The top-level `paths` of a modular workflow adds only explicit connections. Always qualify both ends.
- The entire workflow can contain up to 64 steps and 128 unique directed links. Set the title, starting step, `layout`, `targetHeight`, `maxHeight` and [appearance](theming.md) on the main workflow.
- Exporting a module keeps internal links, including those declared in the main workflow. Links between modules stay in the main workflow. Download the file before refreshing.

## Compose in code

```tsx
import { HelpfulFlow } from "helpful-flow";
import { compileAppearance, compileFlow } from "helpful-flow/dsl";
import "helpful-flow/styles.css";

const write = { id: "write", steps: [{ id: "draft", label: "Draft" }] };
const review = { id: "review", steps: [{ id: "check", label: "Review" }] };
const flow = compileFlow({
  version: 1,
  title: "Publish",
  currentId: "write:draft",
  modules: [write, review],
  paths: ["write:draft -> review:check"],
  appearance: compileAppearance({ skin: "soft", accent: "#14765e" }),
});

export function PublishGuide() {
  return <HelpfulFlow {...flow} locale="en" />;
}
```

If both groups have a step called `start`, use `write:start` and `review:start` to tell them apart. Run [the CLI check](DSL.md) on the combined file to catch broken links before publishing.
