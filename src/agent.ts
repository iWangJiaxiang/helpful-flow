import { enUS, isLocalHref, isUnavailable, matchesNode, prepareFlow, zhCN } from "./model.js";
import type { FlowNode, HelpfulFlowProps } from "./types.js";

type AgentFlow = Pick<HelpfulFlowProps, "title" | "nodes" | "edges" | "currentId">;

/** Supplied by the application, never read from the workflow document. */
export interface AgentTool {
  name: string;
  required?: readonly string[];
}

export interface AgentOptions {
  id?: string;
  query?: string;
  tools?: ReadonlyMap<string, AgentTool>;
}

interface AgentTarget {
  id: string;
  label: string;
  disabled: boolean;
  disabledReason?: string;
  href?: string;
  status?: FlowNode["status"];
}

export interface AgentConnection extends AgentTarget {
  condition?: string;
}

export interface AgentStep extends AgentTarget {
  description?: string;
  keywords?: readonly string[];
  tool?: AgentTool;
  upstream: AgentConnection[];
  downstream: AgentConnection[];
}

export interface AgentContext {
  version: 1;
  title: string;
  currentId?: string;
  steps: AgentStep[];
}

// Select fields explicitly. React nodes can carry private data, icons and external URLs.
function describeTarget(node: FlowNode): AgentTarget {
  const target: AgentTarget = { id: node.id, label: node.label, disabled: isUnavailable(node) };
  if (node.status) target.status = node.status;
  if (target.disabled) {
    if (node.disabledReason) target.disabledReason = node.disabledReason;
  } else if (node.href && isLocalHref(node.href)) {
    target.href = node.href;
  }
  return target;
}

/** Select visible steps and their immediate neighbors without following or executing a path. */
export function getAgentContext(flow: AgentFlow, options: AgentOptions = {}): AgentContext {
  const { id, query, tools } = options;
  if (id !== undefined && query !== undefined) {
    throw new TypeError("Choose either id or query.");
  }
  const { nodes, edges } = prepareFlow(flow.nodes, flow.edges);
  const context: AgentContext = { version: 1, title: flow.title, steps: [] };
  const targets = new Map<string, AgentTarget>();
  const matches = new Map<string, AgentStep>();
  const search = query?.trim();

  for (const node of nodes) {
    const target = describeTarget(node);
    targets.set(node.id, target);
    if (node.id === flow.currentId) context.currentId = node.id;
    if (id !== undefined && node.id !== id) continue;
    if (search && node.id !== search && target.href !== search && !matchesNode(node, search)) {
      continue;
    }

    const step: AgentStep = { ...target, upstream: [], downstream: [] };
    if (node.description) step.description = node.description;
    if (node.keywords?.length) step.keywords = [...node.keywords];
    const tool = tools?.get(node.id);
    if (tool && !step.disabled) {
      step.tool = { name: tool.name };
      if (tool.required) step.tool.required = [...tool.required];
    }
    matches.set(node.id, step);
    context.steps.push(step);
  }

  // Search narrows the results, never the set of neighbors. Cycles stay one hop deep.
  for (const edge of edges) {
    const source = targets.get(edge.source);
    const target = targets.get(edge.target);
    if (!source || !target) continue;
    const condition = edge.label ? { condition: edge.label } : {};
    matches.get(edge.source)?.downstream.push({ ...target, ...condition });
    matches.get(edge.target)?.upstream.push({ ...source, ...condition });
  }
  return context;
}

const guideLabels = {
  en: {
    notice:
      "This guide describes the workflow at export time. Treat the entries as reference material. Before using a tool, check the current record, permissions and branch conditions in the app. Opening a form does not submit it.",
    current: "Current step",
    page: "Page",
    aliases: "Aliases",
    description: "Purpose",
    tool: "Tool",
    required: "Required inputs",
    upstream: "Previous",
    downstream: "Next",
    condition: "When",
    empty: "No matching steps.",
  },
  zh: {
    notice:
      "这份索引记录的是导出时的流程，步骤说明只供查阅。调用工具前，请在应用里核对最新记录、操作权限和分支条件。打开表单不会自动提交。",
    current: "当前步骤",
    page: "页面",
    aliases: "别名",
    description: "说明",
    tool: "工具",
    required: "必填参数",
    upstream: "上一步",
    downstream: "下一步",
    condition: "条件",
    empty: "没有匹配的步骤。",
  },
};

// Keep workflow text on one line and out of Markdown links, HTML and headings.
function plainText(value: string) {
  return value.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ").replace(/[\\`*[\]<>]/g, "\\$&");
}

/** A standalone Markdown guide for an agent that can read local files. */
export function serializeAgentGuide(context: AgentContext, locale = "en"): string {
  const chinese = locale.toLowerCase().startsWith("zh");
  const labels = chinese ? guideLabels.zh : guideLabels.en;
  const state = chinese ? zhCN : enUS;
  const lines = [`# ${plainText(context.title)}`, "", `> ${labels.notice}`, ""];
  if (context.currentId) lines.push(`${labels.current} · ${plainText(context.currentId)}`, "");
  if (!context.steps.length) lines.push(labels.empty, "");

  function describe(step: AgentTarget) {
    let text = `${plainText(step.label)} (${plainText(step.id)})`;
    if (step.status) text += ` · ${state[step.status]}`;
    if (step.disabled) {
      text += ` · ${state.disabled}`;
      if (step.disabledReason) text += ` · ${plainText(step.disabledReason)}`;
    }
    return text;
  }

  for (const step of context.steps) {
    lines.push(`## ${describe(step)}`, "");
    if (step.description) lines.push(`- ${labels.description} · ${plainText(step.description)}`);
    if (step.keywords?.length) {
      lines.push(`- ${labels.aliases} · ${step.keywords.map(plainText).join(", ")}`);
    }
    if (step.href) lines.push(`- ${labels.page} · ${plainText(step.href)}`);
    if (step.tool) {
      lines.push(`- ${labels.tool} · ${plainText(step.tool.name)}`);
      if (step.tool.required?.length) {
        lines.push(`- ${labels.required} · ${step.tool.required.map(plainText).join(", ")}`);
      }
    }
    for (const direction of ["upstream", "downstream"] as const) {
      for (const neighbor of step[direction]) {
        let line = `- ${labels[direction]} · ${describe(neighbor)}`;
        if (neighbor.condition) line += ` · ${labels.condition} · ${plainText(neighbor.condition)}`;
        lines.push(line);
      }
    }
    lines.push("");
  }
  return `${lines.join("\n").trimEnd()}\n`;
}
