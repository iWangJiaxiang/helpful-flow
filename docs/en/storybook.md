# Explore HelpfulFlow in Storybook

Run `npm ci` and `npm run storybook` from the repository. Open port 6006. For a static build, run `npm run build-storybook` and serve it with `python3 -m http.server 6006 --bind 127.0.0.1 --directory storybook-static`.

## A three-minute walkthrough

1. Open the purchase playground under **HelpfulFlow → 交互体验 → 自由调试**. The sidebar and sample start in Chinese. In **Controls**, set `locale` to `en`. Choose **Direct order**, then reopen **Workflow** to see the **Current** badge.
2. Set `theme` to `dark`. Try `accent`, `cornerRadius`, `lineWidth` and `density`.
3. Type `stock` and press Enter. Watch `onQueryChange`, `onSelect`, `onOpenChange` and `navigate` in Actions. Open the `navigate` entry to see the URL.
4. Use a phone viewport. Compare long labels, a conditional branch and the list view.
5. Try the external button in the controlled example. In the draft example, search for `draft` and press Enter. Press Escape, clear the unsaved draft checkbox and try again.

## Scenarios

| Group | What to try |
| --- | --- |
| Interaction | Purchase routes, hover or click, sequential steps and a dark English dialog |
| States | Disabled reasons, conditional or dashed paths, independent entries and an empty workflow |
| Customization | Branded trigger, content renderers, keyboard-only diagram and long text on narrow screens |
| App integration | External control, focus restoration, draft protection and custom search |
| Modules | Synchronize a dialog and inline map, then add an archive stage with a shared style |
| DSL | Edit and export, fetch on demand and consume a precompiled module. Set `source` to `retry` in the dynamic story to see a self-loop with a long condition |

## Compare two loading strategies

In the dynamic story, open the panel and inspect the network request. Reopen it to check reuse. Try a missing URL and retry. In the static example, inspect the precompiled import. A static build avoids runtime DSL parsing. See the [workflow DSL](DSL.md) for both paths.

## Controls

Change one control at a time. Compare `layout`, `edgeStyle`, `density` and `theme`. Turn search and view switching on and off. Inspect the accessibility panel and try keyboard navigation manually, including Esc, Enter, text composition and focus return. Look for callbacks in Actions. To edit your own workflow, open [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html).
