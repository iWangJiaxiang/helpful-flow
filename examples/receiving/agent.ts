import { type AgentStep, type AgentTool, getAgentContext } from "../../src/agent.js";
import { compileFlow } from "../../src/dsl.js";
import purchase from "../dsl/purchase.flow.json";
import type { Language } from "../language.js";
import { sampleText } from "../samples.js";
import type { Purchase } from "./warehouse.js";

// Only the host supplies tool names. Posting a receipt is a separate form action.
export const tools = new Map<string, AgentTool>([
  ["review", { name: "get_purchase_order", required: ["orderId"] }],
  ["receive", { name: "open_receipt", required: ["orderId"] }],
  ["inventory", { name: "read_stock", required: ["sku"] }],
]);

export function receivingFlow(language: Language) {
  // The original purchase example ends at receiving. Show its effect in this demo only.
  const flow = compileFlow(
    sampleText(
      {
        ...purchase,
        steps: [
          ...purchase.steps,
          {
            id: "inventory",
            label: language === "zh" ? "库存台账" : "Inventory",
            href: "/inventory",
          },
        ],
        paths: [...purchase.paths, "receive -> inventory"],
      },
      language,
    ),
  );
  const nodes = flow.nodes.map((node) => {
    const { status, ...step } = node;
    if (node.id !== "receive") return step;
    return {
      ...step,
      keywords: [
        ...new Set([
          ...(node.keywords ?? []),
          "验收",
          "收货",
          "入库",
          "货到了",
          "到货",
          "收到了",
          "receive",
          "stock",
          "arrived",
          "delivery",
        ]),
      ],
    };
  });
  return { title: flow.title, nodes, edges: flow.edges };
}

export type ReceivingFlow = ReturnType<typeof receivingFlow>;

// A deliberately small local matcher. Unrecognized or ambiguous requests stay read-only.
export function matchRequest(text: string, flow: ReceivingFlow) {
  const normalized = text.normalize("NFKC").toLowerCase();
  const orderIds = new Set<string>();
  const remaining = normalized.replace(/\bpo[- ]?(\d+)\b/g, (_, digits) => {
    orderIds.add(`PO-${digits}`);
    return " ";
  });
  const orderId = orderIds.size === 1 ? [...orderIds][0] : undefined;
  const quantities = [...remaining.matchAll(/(-?\d+(?:[.,]\d+)*)\s*(?:箱|box(?:es)?\b)/g)];
  const amount = quantities.length === 1 ? quantities[0]?.[1] : undefined;
  const quantity = amount && /^\d+$/.test(amount) ? amount : "";
  const words = flow.nodes.flatMap((node) => [node.label, ...(node.keywords ?? []), node.href]);
  const query = words.find((word) => word && normalized.includes(word.toLowerCase()));
  const cancelled =
    /不要|不用|暂不|先不|别帮|别[再急]?入库|取消|撤销|退货|作废|don['’]t|do not|cancel|return\b/.test(
      normalized,
    );
  if (!query || cancelled) return;
  const context = getAgentContext(flow, { query, tools });
  const [step] = context.steps;
  if (context.steps.length !== 1 || step?.id !== "receive" || step.disabled) return;
  const lookupOnly =
    /哪里|哪儿|在哪|怎么|如何|流程|只查|查询|找入口|什么位置|\bwhere\b|\bhow\b|look up/.test(
      normalized,
    );
  return { orderId, quantity, query, step, lookupOnly, context };
}

export type RequestMatch = NonNullable<ReturnType<typeof matchRequest>>;

export function checkRoute(order: Purchase, review: AgentStep, request: RequestMatch) {
  const branch = review.downstream.find((step) => step.id === order.route);
  if (!branch || branch.disabled || !request.step.upstream.some((step) => step.id === branch.id))
    return "noRoute";
  if (!order.approved) return "pending";
  if (order.received) return "duplicate";
  if (branch.id === "contract" && !order.contract) return "unsigned";
  return "verified";
}
