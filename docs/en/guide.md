# Using a workflow

A workflow shows where you are and which actions are available next. Try the [purchase demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html) before adding a map to your own app.

The docs, Studio and live demo use your browser’s primary language. Chinese variants open Simplified Chinese. Other languages use the available translation or fall back to English. Use the language button in the header to save your preference. Switching keeps your edits, imported data and demo notes intact.

## First visit

1. Select **Workflow** beside the page title. On a computer, hovering for about 420 ms also opens the map. Move away to cancel the timer. On touch screens, tap the button.
2. Find **Current**. Follow the outgoing arrows from **Review**. A small purchase can go to **Direct order**. If you need a contract, choose **By contract**.
3. Both routes lead to **Receive goods**. Choose a step to go there. Reopen the workflow to see your new position.

Try typing in **Working notes**, visiting another step, then returning. The demo keeps a separate draft for each step until you refresh. A real app decides how to save work and restore the current route.

## Read the map

| Marker | Meaning |
| --- | --- |
| Current | Your position, supplied by the app |
| Highlighted outline | The item Enter will open. Move the pointer or use arrow keys to change it |
| Check or warning | A completion or attention flag supplied by the app |
| Lock | The step is unavailable. Check the reason below its name |
| Text on a link | A condition for taking that branch |

Opening the map, highlighting a step or searching leaves the form untouched. The app handles approvals and access checks.

## Find a destination

Search for `stock` to find **Receive goods** by an alias. Search checks names, descriptions and keywords. Every word must match. Clear the field to return to the diagram. On narrow screens a list may show how you reached each step.

## Keyboard and dismissal

| Key | Action |
| --- | --- |
| Tab / Shift + Tab | Move through controls |
| Up / Down | Highlight a different step |
| Left / Right, Home / End | Move or jump to an end. In a populated search field these keys still edit text |
| Enter | Open the highlighted result. Confirm input method composition first |
| Escape | Close the dialog and restore focus |
| Ctrl K / ⌘ K | Open the workflow in the demo or an app that enabled the shortcut |

You can also close the dialog with its close button, the backdrop or an empty part of the canvas. Switch languages in the dialog footer or the page header. Close the dialog to change the theme.

## Common questions

**Where is the button?** An app may use its own trigger or show it on selected pages. Check your workspace and role.

**Why did the page stay put?** You may have selected your current page, a disabled step or a route protected by unsaved changes. Check the step and footer for details.

**Why do I see a list?** Clear your search first. Independent entries and diagrams that cannot fit the viewport use a list automatically.

## Try your own workflow

Open [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html) or run `npm run dev`. Choose a sample or **New workflow**. The writing example offers two ways to edit an article. Try both, then use **Preview** to open the dialog.

1. Under **Content**, change a name, description, aliases, URL or icon. Choose **Apply changes**. To change the starting position, select **Set as current step**. Previewing never follows your URLs.
2. Under **Style**, compare Soft, Minimal and Bold. Adjust the accent, color mode, corner radius, links and spacing. Use **Save style** to reuse those choices.
3. Add steps and connect them under **Next steps**. The **JSON** tab shows the editable source, including validation errors. You can save invalid drafts for repair. Code export requires a valid workflow.
4. Choose **Get code → Workflow JSON** and save your file. You can import it again. Temporary zoom, selection and view settings stay out of the file. Save before refreshing.

See [Reusable modules](modules.md) to share a stage across workflows. The language switch changes controls and untouched samples. Your own draft text stays as written.
