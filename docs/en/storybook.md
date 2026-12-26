# Explore HelpfulFlow in Storybook

Run `npm ci` and `npm run storybook` from the repository. Open port 6006. For a static build, run `npm run build-storybook` and serve it with `python3 -m http.server 6006 --bind 127.0.0.1 --directory storybook-static`.

## A three-minute walkthrough

1. Open the interactive purchase example. Choose the direct order branch. Watch the host title change, then reopen the dialog and find **Current**.
2. In Controls, set `locale` to `en` and `theme` to `dark`. Try accent, corner radius, line width and compact density.
3. Type `stock` and press Enter. Watch `onQueryChange`, `onSelect`, `onOpenChange` and `navigate` in Actions. The example records navigation locally.
4. Use a phone viewport. Compare long labels, a conditional branch and the list view.
5. Try an external trigger, a blocked change with an unsaved draft and an ID-based search.

## Scenarios

| Group | What to try |
| --- | --- |
| Interaction | Purchase routes, hover or click, sequential steps and a dark English dialog |
| States | Disabled reasons, conditional or dashed paths, independent entries and an empty workflow |
| Customization | Branded trigger, content renderers, keyboard-only diagram and long text on narrow screens |
| App integration | External control, focus restoration, draft protection and custom search |
| Modules | Synchronize a dialog and inline map, then add an archive stage with a shared style |
| DSL | Edit and export, fetch on demand and consume a precompiled module |

## Compare two loading strategies

In the dynamic story, open the panel and inspect the network request. Reopen it to check reuse. Try a missing URL and retry. In the static example, inspect the precompiled import. A static build avoids runtime DSL parsing. See the [workflow DSL](DSL.md) for both paths.

## Controls

Change one control at a time. Compare `layout`, `edgeStyle`, `density` and `theme`. Turn search and view switching on and off. Inspect the accessibility panel and try keyboard navigation manually, including Esc, Enter, text composition and focus return. Host callbacks appear in Actions. For the standalone editing experience, open [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html).
