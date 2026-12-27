# How a local agent finds the receiving page

A delivery arrives at the warehouse. If a colleague asks “Where do I record this delivery?”, you can point them to **Receive goods**. If they ask you to record 12 boxes against PO-1024, you need to check the purchase order first. Has it been approved? Does the box count match?

An agent needs the same distinction. HelpfulFlow shows that “stock” is another name for the receiving page at `/stock`. The purchasing system tells the agent whether it can record this particular delivery.

## Try an order in your browser

[Open the receiving demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=en) or choose **AI navigation → Receiving demo** in Studio. The browser uses keyword matching and three fictional orders. You don’t need an account or a language model. The example leaves your Studio edits intact.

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

You can give Codex a separate workspace with the same purchasing workflow and inventory rules as the browser demo. In this version, Codex interprets the request and chooses the commands. The warehouse program accepts explicit arguments such as an order ID and a box count.

Use Node.js 24 and npm 11 in a [HelpfulFlow checkout](https://github.com/iWangJiaxiang/helpful-flow). Run `npm ci` once to install dependencies. The following command prints the path to a new workspace. Each run starts with an empty receipt ledger.

```sh
npm run --silent demo:codex -- --locale en
```

Open that directory in Codex and ask it to record the 12 boxes for PO-1024. If you’re signed in to the Codex CLI, you can also run the command below **inside the newly generated directory**. The option that skips the Git check is for a standalone example directory without Git history.

```sh
codex exec --ephemeral --sandbox workspace-write --skip-git-repo-check 'The 12 boxes for PO-1024 have arrived. Please receive them into stock.'
```

The warehouse runs locally. Codex uses its configured model service, so keep real orders and credentials out of this sample directory.

### How Codex finds the right workflow

The workspace’s `AGENTS.md` points to `llms.txt`. That file lists three workflows for writing, purchasing and publishing. The purchasing guide in `flows/purchase.md` lists the pages, branch conditions and tools the app makes available. Both demos add **Inventory** to the end of the [basic purchase workflow](../../examples/dsl/purchase.flow.json) so you can check stock after receiving a delivery.

These are selected commands from a Codex session that recorded PO-1024 using the Chinese example. The session had already seen the sample code and started with a fresh ledger. In the first row, `验收` is the Chinese alias for receiving. Use `receive` with the English workspace. Other sessions may choose a different order of queries or ask you to confirm before submitting.

| What Codex checked | Command | Result |
| --- | --- | --- |
| Where to record the delivery | `node app.mjs find 验收` | Step `receive` opens `/stock`. Inventory comes next. |
| Which branch applies | `node app.mjs get_purchase_order PO-1024` | Approved contract order, still awaiting delivery |
| How many boxes to expect | `node app.mjs open_receipt PO-1024` | The warehouse expects 12 boxes of KB-80. |
| How many are in stock | `node app.mjs read_stock KB-80` | 36 boxes |
| Record the delivery as requested | `node app.mjs create_receipt PO-1024 12 --confirm` | Receipt RK-1024 |
| Check the new balance | `node app.mjs read_stock KB-80` | 48 boxes |

Open `receipts/PO-1024.json` to inspect the saved receipt. Each line of `operations.jsonl` records a command the app handled, its arguments, the time and the result. File reads and help requests stay out of this log.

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
