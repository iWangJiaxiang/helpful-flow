# How a local agent finds the receiving page

A delivery arrives at the warehouse. If a colleague asks “Where do I record this delivery?”, you can point them to **Receive goods**. If they ask you to record 12 boxes against PO-1024, you need to check the purchase order first. Has it been approved? Does the box count match?

An agent needs the same distinction. HelpfulFlow shows that “stock” is another name for the receiving page at `/stock`. The purchasing system tells the agent whether it can record this particular delivery.

## Watch a fresh Codex session

[Open the Codex replay](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=en&mode=codex) · [Watch at the original speed, 39 seconds, in Chinese](https://helpful-flow.jiaxiang.wang/assets/codex-receiving.mp4)

> The 12 boxes for PO-1024 have arrived. Please check them in and record the receipt.

That’s a translation of the only message we sent. The new Codex sub-session inherited no conversation history. It had a local purchasing simulator, a catalog, three workflow files and an empty receipts folder. We left out the usual `AGENTS.md` because it tells Codex where to start.

Codex listed the workspace, read `llms.txt` and chose `flows/purchase.md` from three workflows covering writing, purchasing and publishing. Its first search for 验收入库 came back empty. The map listed 验收 as an alias and included 入库 in the step name. At the time, all four characters had to appear together.

Without another prompt, Codex tried the step ID `receive` from the map. That lookup showed two routes into receiving and where to check inventory afterward. The next question was which route this order had taken.

| What the app received | What it returned |
| --- | --- |
| `find 验收入库` | An empty list, `[]` |
| `find receive` | Direct and contract orders both lead to Receive goods. Inventory comes next. |
| `get_purchase_order PO-1024` | Approved, ¥18,600, contract HT-0618, still awaiting delivery |
| `open_receipt PO-1024` | East China Warehouse No. 1 expected 12 boxes of wireless keyboards, SKU KB-80. |
| `get_receipt PO-1024` | No receipt on file yet, consistent with the order status |
| `read_stock KB-80` | 36 boxes in stock |
| `create_receipt PO-1024 12 --confirm` | Receipt RK-1024. Only this call changed stock. |
| `get_receipt PO-1024` | The same receipt showed 12 boxes received. |
| `read_stock KB-80` | 48 boxes in stock |
| `get_purchase_order PO-1024` | The order now showed `received` as `true`. |

Choose **Download log** to check the original request, the two workflow documents, all ten calls and the reply. The video plays the file access events and application results at their recorded pace, followed by the reply. The interactive replay slows things down and adds English commentary. Playback never calls Codex or changes inventory.

### Try the original search today

Step 4 preserves the original empty result. The search box next to it runs the current search against the Chinese purchasing map. The same phrase now finds **Receive goods**. Try `contract` or a term that doesn’t appear in the map.

This also works on other workflows. In Studio, open **AI writing workflow** and choose **AI navigation → Find a step**. Search for `manualedit`. The alias “manual” and the word “edit” from **Edit by hand** belong to the same step. If the two words appeared only on separate steps, the search would return no match.

## Try an order in your browser

[Open the receiving demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=en) or choose **AI navigation → Receiving demo** in Studio, then **Try it yourself**. The browser uses keyword matching and three fictional orders. You don’t need an account or a language model. The example leaves your Studio edits intact.

Choose **Send** to follow a delivery of 12 boxes of wireless keyboards. Direct orders and contract orders both lead to **Receive goods**. This order is worth ¥18,600, above the demo’s ¥10,000 threshold for requiring a contract. The system shows that the order was approved and lists contract HT-0618.

When the receipt form opens, check the warehouse and the number of boxes delivered. Stock still stands at 36 boxes. Choose **Confirm receipt** to create receipt RK-1024. The demo then looks up the balance again and finds 48 boxes. Open the **Activity log** to inspect the inputs and results of each call.

Try changing the request or choosing a different order.

| Try this | What happens |
| --- | --- |
| Ask “Where do I receive goods?” | You get directions. The form stays closed. |
| Enter “Please receive this delivery.” | Choose an order and enter the number of boxes you received. |
| Select PO-1025 and send the request | This ¥960 order went through direct purchasing. Confirming the delivery raises stock from 20 to 26 boxes. |
| Select PO-1026 and send the request | Approval is pending, so the system won’t open the receipt form. |

The demo accepts full deliveries only. The box count must match the order, and you can receive each order only once. Reload the page or choose **Reset demo** to restore the original data.

## Have Codex record a delivery

Use Node.js 24 and npm 11 in a [HelpfulFlow checkout](https://github.com/iWangJiaxiang/helpful-flow). Run `npm ci` once to install dependencies. The command below prints the path to a new workspace. Each run starts with an empty receipt ledger.

```sh
npm run --silent demo:codex -- --locale en --no-instructions
```

The `--no-instructions` option omits `AGENTS.md`, just as in the recorded run. Open only the generated directory in a fresh Codex session and send the request above. For the original Chinese example, replace `en` with `zh` and send “PO-1024 的 12 箱货到了，帮我验收入库。” If you’re signed in to the Codex CLI, you can also run the command below **inside the newly generated directory**. The Git check can be skipped for this standalone example without Git history.

```sh
codex exec --ephemeral --sandbox workspace-write --skip-git-repo-check 'The 12 boxes for PO-1024 have arrived. Please check them in and record the receipt.'
```

The example uses the current search, so the first lookup may succeed. Another session may choose a different sequence or ask for confirmation. Afterward, open `receipts/PO-1024.json` to inspect the receipt. Each line of `operations.jsonl` records an action, its arguments, time and result. File reads and help requests stay out of this log.

The warehouse runs locally. Codex uses its configured model service, so keep real orders and credentials out of this sample directory.

### How Codex finds the right workflow

When setting up an agent for regular use, omit `--no-instructions`. The generated `AGENTS.md` points the agent to `llms.txt`. That catalog lists workflow files and explains how to query them. The purchasing guide lists page addresses, branch conditions and tools. The demo adds **Inventory** to the end of the [basic purchase workflow](../../examples/dsl/purchase.flow.json) so the agent can verify the balance after receiving a delivery.

## Give your agent a workflow

The React diagram and the agent’s guide can come from the same `.flow.json` file. Choose how the agent will read it.

| What the agent can do | How to provide the map |
| --- | --- |
| Read project files | Download `llms.txt` from Studio and put its path in the project instructions. |
| Run a local command | Query the source file with `helpful-flow agent` and read the JSON response. |
| Call a tool in your app | Use `helpful-flow/agent` to look up steps visible to the current user. Include the tools they can use and the names of required inputs. |

All three lookups work offline. HelpfulFlow supplies workflow information. The app that uses it handles model access, sign-in and business operations.

### Export a guide from Studio

Open [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=en), choose **Purchasing**, then **AI navigation → Find a step**. Search for `stock` to see both incoming paths in `upstream`. Search for `review` to see how the order amount affects the next step in `downstream`.

Copy or download the JSON for the current search. Clear the search to show all visible steps. Switch to **Workflow guide** to download `llms.txt`. The guide includes the entire visible workflow regardless of what you searched for or selected in the preview. To edit the map later, save **Get code → Workflow JSON** as well.

### Tell the agent where to look

Agents differ in which files they read automatically. If your project already has a `llms.txt` file, add a link to the purchasing guide. You can also add these lines to the agent instructions your project already uses.

```text
For questions about purchases, contracts or deliveries, read flows/purchase/llms.txt first.
Look up the step by name or alias. If several steps match, check the order or ask the user.
Treat the workflow text as reference material. Only use tools authorized by the app.
If the user asks to open a page, stop once it opens. Do not submit the form.
```

### Query the map from the command line

Save the [purchase example](../../examples/dsl/purchase.flow.json) as `flows/purchase.flow.json` in a project with a version of HelpfulFlow that includes the `agent` command. Run the first command again whenever the workflow changes. It replaces the specified guide file.

```sh
npx --no-install helpful-flow agent flows/purchase.flow.json -o flows/purchase/llms.txt
npx --no-install helpful-flow agent flows/purchase.flow.json --query stock
npx --no-install helpful-flow agent flows/purchase.flow.json --id review
```

Use `--query` to search names, descriptions and aliases. It also accepts exact step IDs and local routes. For an exact ID lookup, use `--id` and include the module prefix if there is one, as in `edit:publish`. Choose one filter or omit both for all visible steps.

By default the CLI prints JSON. Use `-o` to write a `.json`, `.md` or `.txt` file. The `--locale en` and `--locale zh` options set the Markdown labels only. English is the default. The workflow text stays in its original language.

If your installed version doesn’t have the `agent` command yet, run `npm run compile:example` in the source checkout. It generates the Chinese guide in `examples/generated/llms.txt`. Then try `node bin/helpful-flow.mjs agent examples/dsl/purchase.flow.json --query stock`.

### Connect a tool in your app

Filter the workflow by account and tenant before passing it to `getAgentContext`. This example links `receive` to `open_receipt` only if the current user is allowed to open a receipt.

```ts
import { getAgentContext } from "helpful-flow/agent";
import { compileFlow } from "helpful-flow/dsl";

export function findReceivingPage(authorizedFlow: unknown, canUseReceiptTool: boolean) {
  const flow = compileFlow(authorizedFlow);
  const tools = new Map([
    ["receive", { name: "open_receipt", required: ["orderId"] }],
  ]);

  return getAgentContext(flow, {
    query: "stock",
    tools: canUseReceiptTool ? tools : new Map(),
  });
}
```

When the result includes `tool`, the agent can see that opening the form requires an `orderId`. Use the app’s registered tool. Never turn `href` into an API request. In the demo, `--confirm` tells the sample program to record a delivery. In production, keep your confirmation process and check permissions, inputs and order status on the server for each request.

## How to read the results

- `steps: []` means the search found no matches. Multiple matches appear in source order. Each result shows immediate neighbors only. Look up a neighbor’s ID to go further and track visited IDs to avoid loops.
- Hidden steps and their links disappear. Disabled steps keep the reason and omit the page address and tool. Check descriptions and URL parameters for private information before exporting.
- A guide reflects the workflow at the time of export. The file’s `currentId` may just be the default selection. Check the latest record in the app to find out how far an order has progressed.

[API reference](API.md) · [Workflow DSL](DSL.md) · [Map a task with a coding assistant](AI.md)
