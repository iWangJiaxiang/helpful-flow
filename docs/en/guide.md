# Using a workflow

A delivery just arrived. Where do you record it? Open the [purchase demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en) to follow the order from review to receipt.

## First visit

1. The map opens with **Current** on **Review**. Notice how **Direct order** and **By contract** both lead to **Receive goods**.
2. Type `stock` in the search box and press **Enter**. The page title changes to **Receive goods**. You can also click that step on the map.
3. Choose **Workflow** beside the title to reopen the map, or hover over the button for a moment. **Current** has moved to **Receive goods**. Press **Escape** to close the map.

Type “Two boxes missing” in **Working notes**. Visit another step and come back. Each step keeps its own note until you refresh the demo.

## Read the map

| Marker | What it tells you |
| --- | --- |
| Current | Where you are now |
| Highlighted outline | Which step Enter will open. Use the pointer or arrow keys to pick another |
| Check mark or exclamation mark | A step is complete or needs attention |
| Lock | You can’t open this step. Look below its name for a reason |
| Text on an arrow | When to take that branch |
| Arrow turns at the edge | Follow it down to the next row. Read the first row to the right and the next to the left. Try **File delivery** in Studio |
| Arrow back to the same step | When to repeat the step, such as retrying a request. Long conditions wrap to show the full text |
| Open full workflow | The map needs more space. Open it in a dialog and press Escape to return |

Choosing **Review** takes you to the review page. In a purchasing app, you’d confirm the order there.

## Find a step

Search for a step by name, a word from its description or a familiar term. In the demo, `stock` is an alias for **Receive goods**.

Try `stock goods` or `stockgoods`. The search can combine the alias “stock” with “goods” from the page name. Every word must belong to the same step.

Clear the search to return to the map. To see which steps lead to a page, choose the list icon in the header.

## Keyboard shortcuts

| Key | What it does |
| --- | --- |
| Tab / Shift + Tab | Move between buttons, the search box and the highlighted step |
| Up / Down | Cycle through available steps |
| Left / Right, Home / End | Move one step or jump to the first or last. When the search box contains text, these keys move the cursor |
| Enter | Open the highlighted step. If you’re composing text, confirm it first |
| Escape | Close the dialog and return to where you opened it |
| Ctrl+K / ⌘+K | Open the map in the demo. If you’re typing a note, click outside the text box first |

You can also close the map with the close button, by clicking outside the dialog or by clicking a blank spot on the canvas.

## Common questions

**Where’s the Workflow button?** In the demo it’s beside the page title. Other apps may use a different button or show the map on certain pages.

**Why am I still on the same page?** Look for **Current** on the step you picked. A lock means the step is unavailable. In **Team setup**, for example, only admins can change **Permissions**. Some apps also ask you to save your work before leaving.

**Why do I see a list?** Clear your search. If you see the **Diagram** button, choose it to switch back. If the button is missing, try widening the window. Steps without any links always appear in a list.

**Can I use the demo offline?** Under **Offline copies**, download the demo, Studio or the [receiving demo](local-agents.md). The saved HTML includes the [step-by-step Codex replay](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=en&mode=codex). The separate video requires an internet connection.

**How do I change languages?** Use the language button at the top of the page or in the demo dialog’s footer. Your steps and notes stay as you wrote them.

A link to a specific language opens in that language. Other links use your saved choice, then your browser preference. Chinese variants open in Simplified Chinese. For other languages, you’ll see the translation if one is available, or English otherwise.

## Try your own workflow

Open [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=en) or run `npm run dev` in a checkout. Try both editing paths in the writing example. To start from scratch, open the workflow menu at the top left and choose **New workflow**.

1. Under **Content**, edit a step’s name, description, search aliases, URL or icon. Select **Set as default step** if you want the map to open at that step. Choose **Apply changes**.
2. Select the previous step and choose **Add step**. Leave **Connect from** checked to link the two. To connect existing steps, select the first one, pick a destination under **Next steps** and choose **Add link**. For a retry, choose **Return to this step** and enter a condition. See **Retry a request** in the workflow menu for an example.
3. Click a step on the map to follow a branch. You’ll stay in Studio. Choose **Preview** to try the dialog.
4. Under **Style**, compare Soft, Minimal and Bold. Adjust the colors, corners and connectors. Choose **Save style** to use the same settings on another map.
5. Choose **Get code**, then download **Workflow JSON**. Import the file to continue editing later. Zoom, list view and the step you tried in the preview stay out of the file.

If you edit the **JSON** directly and see an error, use **Save source** to keep a draft. Fix the error before exporting the component. See [Reusable modules](modules.md) to share a group of steps across workflows.
