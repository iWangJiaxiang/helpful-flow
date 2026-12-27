import type { FlowEdge, FlowLabels, FlowNode } from "./types.js";

export const zhCN: FlowLabels = {
  trigger: "业务流程",
  search: "搜索步骤或关键词…",
  clear: "清空搜索",
  close: "关闭",
  diagram: "流程图",
  list: "列表",
  current: "当前",
  done: "已完成",
  warning: "需关注",
  disabled: "不可用",
  empty: "暂无可见步骤",
  noMatches: "未找到匹配的步骤",
  move: "切换步骤",
  select: "打开",
  from: "来自",
  to: "前往",
  steps: (count) => `${count} 个步骤`,
};

export const enUS: FlowLabels = {
  trigger: "Workflow",
  search: "Search steps or keywords…",
  clear: "Clear search",
  close: "Close",
  diagram: "Diagram",
  list: "List",
  current: "Current",
  done: "Done",
  warning: "Attention",
  disabled: "Unavailable",
  empty: "No visible steps",
  noMatches: "No matching steps",
  move: "Move",
  select: "Open",
  from: "From",
  to: "To",
  steps: (count) => `${count} ${count === 1 ? "step" : "steps"}`,
};

export function sequenceEdges(nodes: readonly Pick<FlowNode, "id">[]): FlowEdge[] {
  const edges: FlowEdge[] = [];
  let previous: string | undefined;
  for (const node of nodes) {
    if (previous !== undefined) edges.push({ source: previous, target: node.id });
    previous = node.id;
  }
  return edges;
}

export function prepareFlow<Data>(nodes: readonly FlowNode<Data>[], edges?: readonly FlowEdge[]) {
  const seen = new Set<string>();
  for (const node of nodes) {
    if (!node.id.trim() || seen.has(node.id)) {
      throw new Error("HelpfulFlow requires a non-empty, unique id for every node.");
    }
    seen.add(node.id);
  }

  // Build the original sequence first. A hidden middle step must not create a new route.
  const connections = edges ?? sequenceEdges(nodes);
  const visibleNodes = nodes.filter((node) => !node.hidden);
  const visibleIds = new Set(visibleNodes.map((node) => node.id));
  const visibleEdges: FlowEdge[] = connections.filter(
    (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target),
  );
  return { nodes: visibleNodes, edges: visibleEdges };
}

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase().trim();
}

export function matchesNode(node: FlowNode, query: string) {
  const content = normalize([node.label, node.description, ...(node.keywords ?? [])].join(" "));
  return normalize(query)
    .split(/\s+/)
    .every((word) => content.includes(word));
}

export function isLocalHref(href: string) {
  return /^(?:\/(?!\/)|[?#])/.test(href) && !/[\\\s\p{Cc}]/u.test(href);
}

export function isWebLink(href: string) {
  try {
    const url = new URL(href, "https://example.invalid/");
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isUnavailable(node: FlowNode) {
  return Boolean(
    node.disabled || (node.href !== undefined && (!node.href.trim() || !isWebLink(node.href))),
  );
}
