import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { getAgentContext, serializeAgentGuide } from "../../src/agent.js";
import { compileFlow } from "../../src/dsl.js";
import creation from "../dsl/creation.flow.json";
import publishing from "../dsl/publishing.flow.json";
import { sampleText } from "../samples.js";
import { receivingFlow, tools } from "./agent.js";
import en from "./en.json";
import { contractMinimum, createWarehouse, orders, type Receipt } from "./warehouse.js";
import zh from "./zh.json";

const language = process.env.HELPFUL_FLOW_DEMO_LANGUAGE === "en" ? "en" : "zh";
const labels = language === "en" ? en : zh;

// Both the index and live search come from the same workflows as the UI.
const workflows = [
  { name: "creation", flow: compileFlow(sampleText(creation, language)) },
  { name: "purchase", flow: receivingFlow(language), tools },
  { name: "publishing", flow: compileFlow(sampleText(publishing, language)) },
];

export function workflowGuides() {
  return workflows.map(({ name, flow, tools }) => ({
    name,
    title: flow.title,
    content: serializeAgentGuide(getAgentContext(flow, { tools }), language),
  }));
}

const help =
  language === "en"
    ? `This demo uses only the sample data in this directory.
Run node app.mjs <command> <arguments>

find <keyword or step ID>                Show adjacent steps, conditions and tools
get_purchase_order <order ID>            Check approval, order amount and contract
open_receipt <order ID>                  Check the SKU, warehouse, quantity due and current stock
create_receipt <order ID> <boxes> --confirm
                                         Receive a full order once, only at the user's request
read_stock <SKU>                         Look up the current stock balance
get_receipt <order ID>                   Look up a saved receipt`
    : `所有操作只影响本目录里的模拟数据。
用法为 node app.mjs <命令> <参数>

find <关键词或步骤 ID>             查找功能、前后步骤、分支条件和可用工具
get_purchase_order <采购单号>      核对审批状态、金额和合同
open_receipt <采购单号>            打开收货单，核对商品、仓库、应收数量和原库存
create_receipt <采购单号> <实收箱数> --confirm
                                  用户明确要求入库时才能提交。每张单只能整单入库一次
read_stock <SKU>                  查询库存台账
get_receipt <采购单号>             查看入库回执`;

const directory = import.meta.dirname;
const receiptPath = (orderId: string) => join(directory, "receipts", `${orderId}.json`);

function loadReceipts(): Receipt[] {
  const receipts: Receipt[] = [];
  for (const order of orders) {
    const path = receiptPath(order.id);
    if (existsSync(path)) receipts.push(JSON.parse(readFileSync(path, "utf8")));
  }
  return receipts;
}

function call(command: string, parameters: string[]) {
  const [value, count, confirmation] = parameters;
  if (!value?.trim() || (command !== "create_receipt" && parameters.length !== 1)) {
    return { error: labels.invalidArguments };
  }
  if (command === "find") {
    return workflows
      .map(({ flow, tools }) => getAgentContext(flow, { query: value, tools }))
      .filter((context) => context.steps.length);
  }

  const warehouse = createWarehouse(loadReceipts());
  const orderId = value;
  switch (command) {
    case "get_purchase_order": {
      const order = warehouse.get_purchase_order({ orderId });
      if (!order) return { error: labels.notFound };
      return { ...order, product: labels[order.product], contractMinimum, currency: "CNY" };
    }
    case "open_receipt": {
      const draft = warehouse.open_receipt({ orderId });
      if (draft.error) return { error: labels[draft.error] };
      return { ...draft, warehouse: labels.warehouse, unit: labels.boxes };
    }
    case "create_receipt": {
      if (confirmation !== "--confirm" || parameters.length !== 3) {
        return { error: labels.confirmRequired };
      }
      if (!count || !/^\d+$/.test(count)) return { error: labels.mismatch };
      const result = warehouse.create_receipt({ orderId, boxes: Number(count) });
      if ("error" in result) return { error: labels[result.error] };

      // One file per valid order. With concurrent callers only the first can post it.
      try {
        writeFileSync(receiptPath(result.orderId), `${JSON.stringify(result, null, 2)}\n`, {
          flag: "wx",
        });
      } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "EEXIST") {
          return { error: labels.duplicate };
        }
        throw error;
      }
      return result;
    }
    case "read_stock": {
      const stock = warehouse.read_stock({ sku: value });
      if (stock.available === undefined) return { error: labels.unknownSku };
      return { ...stock, warehouse: labels.warehouse, unit: labels.boxes };
    }
    case "get_receipt":
      return warehouse.receipts.get(orderId) ?? { error: labels.noReceipt };
    default:
      return { error: labels.invalidArguments };
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [command, ...parameters] = process.argv.slice(2);
  if (!command || command === "--help" || command === "help") {
    console.log(help);
  } else {
    const result = call(command, parameters);
    const event = { time: new Date().toISOString(), command, parameters, result };
    appendFileSync(join(directory, "operations.jsonl"), `${JSON.stringify(event)}\n`);
    console.log(JSON.stringify(result, null, 2));
    if ("error" in result) process.exitCode = 1;
  }
}
