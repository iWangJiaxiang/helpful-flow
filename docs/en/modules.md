# Reusable modules and styles

A module holds related steps and the links inside a stage. A style holds appearance settings. Keep them in separate files so another workflow can reuse either one.

## Start from a blank workflow

In [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html), open the workflow menu and choose **New workflow**. Enter a name and decide whether to keep the current style. Under **Content**, add a step named “Write draft” with module ID `write` and step ID `draft`. Add another step named “Review” and connect it from the draft. A new module ID starts a new group.

## Walk through it in Studio

1. Open the [writing example](../../examples/dsl/creation.flow.json). Try the manual and AI branches. Selecting a step only moves the preview. Use **Set as current step** and **Apply changes** to save a starting position.
2. Under **Content modules**, download a module. Import the [archive module](../../examples/dsl/archive.module.json) into the writing workflow. Studio creates a separate draft.
3. Select **Publish article**. Under **Next steps**, connect it to **Collect assets**. Check that both editing branches can reach the archive.
4. In **Style**, change the accent and choose **Save style**. Import the resulting `.appearance.json` into another workflow. Compare with the [forest style](../../examples/dsl/forest.appearance.json).
5. Choose **Get code → Workflow JSON**. Reimport the file and confirm the modules, initial step and links. Use this source for future edits. Compiled output flattens the graph.

## Conflicts and updates

If the module ID already exists, choose a fresh ID to keep both groups. In a modular workflow you can also update the existing module in a new draft. Every incoming and outgoing bridge and the initial step must still resolve. If an update fails, keep the old IDs or edit the parent links first. The original draft stays available.

## Conventions

- Use either `steps` or `modules`. IDs are local inside a module. Module IDs must be unique and contain no colon. A fully qualified ID such as `write:draft` must fit 64 characters.
- Omit a module’s `paths` to connect adjacent steps. Use `[]` for independent entries. The top-level `paths` of a modular workflow adds only explicit connections. Always qualify both ends.
- The entire workflow can contain up to 64 steps and 128 unique directed links. The parent owns the title, starting step, layout and [appearance](theming.md).
- Exporting a module keeps internal links, including those declared in the parent. Keep cross-module links with the parent. Download before refreshing.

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

Use [DSL validation](DSL.md) before serving a new module set. The host supplies authorization and real progress.
