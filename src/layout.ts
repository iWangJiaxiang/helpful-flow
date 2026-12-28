import {
  type EdgeLabel,
  Graph,
  type GraphLabel,
  layout,
  type NodeLabel,
  type Point,
} from "@dagrejs/dagre";
import type { EdgeStyle, FlowEdge, FlowLayout, FlowNode } from "./types.js";
import { wrapGraph } from "./wrap.js";

export type BoxSizes = Map<string, { width: number; height: number }>;

interface LayoutInput {
  nodes: readonly FlowNode[];
  edges: readonly FlowEdge[];
  sizes: BoxSizes;
  width: number;
  height: number;
  layout: FlowLayout;
  edgeStyle: EdgeStyle;
  compact: boolean;
  spacious?: boolean;
}

// Leave the sides used by ordinary links free. The label sits outside the bend.
const loopDepth = 30;

// A narrow row still needs space for a step, its condition and the bends on both sides.
const wrapMinNodeWidth = 120;
const wrapLabelWidth = 112;
const wrapLinkSpace = 84;

function loopPath(
  node: NodeLabel,
  horizontal: boolean,
  style: EdgeStyle,
  direction: number,
  depth: number,
) {
  const centerX = node.x ?? 0;
  const centerY = node.y ?? 0;
  if (horizontal) {
    const side = centerY + (direction * node.height) / 2;
    const left = centerX - node.width / 4;
    const right = centerX + node.width / 4;
    const bend = side + direction * depth;
    const start = `M ${right} ${side}`;
    return style === "curve"
      ? `${start} Q ${right} ${bend} ${centerX} ${bend} T ${left} ${side + direction * 3}`
      : `${start} V ${bend} H ${left} V ${side + direction * 3}`;
  }
  const right = centerX + node.width / 2;
  const top = centerY - node.height / 4;
  const bottom = centerY + node.height / 4;
  const bend = right + loopDepth;
  const start = `M ${right} ${top}`;
  return style === "curve"
    ? `${start} Q ${bend} ${top} ${bend} ${centerY} T ${right + 3} ${bottom}`
    : `${start} H ${bend} V ${bottom} H ${right + 3}`;
}

function arrange(
  input: LayoutInput,
  horizontal: boolean,
  nodeWidth: number,
  labelWidth = 128,
  tight = false,
) {
  const wrap = input.layout === "wrap";
  const depth = tight ? 20 : loopDepth;
  const maxLabelWidth = horizontal ? labelWidth : Math.min(128, Math.max(72, input.width - 200));
  const horizontalGap = input.spacious ? 68 : input.width < 840 ? 33 : 46;
  const rankGap = horizontal && !wrap ? horizontalGap : 32;
  const nodeGap = wrap || input.compact ? 14 : horizontal && input.spacious ? 68 : 20;
  const graph = new Graph<GraphLabel, NodeLabel, EdgeLabel>({ multigraph: true });
  graph.setGraph({
    rankdir: horizontal ? "LR" : "TB",
    ranksep: tight ? 20 : rankGap,
    nodesep: tight ? 8 : nodeGap,
    edgesep: tight ? 8 : 12,
  });
  const keys = new Map<string, string>();
  input.nodes.forEach((node, index) => {
    const key = `step-${index}`;
    keys.set(node.id, key);
    graph.setNode(key, {
      width: nodeWidth,
      height: input.sizes.get(`node:${node.id}`)?.height ?? (input.compact ? 92 : 116),
    });
  });
  input.edges.forEach((edge, index) => {
    const source = keys.get(edge.source);
    const target = keys.get(edge.target);
    if (!source || !target) return;
    let width = 0;
    let height = 0;
    if (edge.label) {
      // Dagre needs nonzero dimensions to position the label before the first measurement.
      const label = input.sizes.get(`label:${edge.label}`);
      width = Math.min(label?.width ?? 1, maxLabelWidth);
      height = label?.height ?? 22;
    }
    if (source === target) {
      if (horizontal) {
        // Dagre transposes self-edge bounds in LR mode. Reserve a square below the node.
        height += depth;
        width = height;
      } else {
        width += loopDepth;
      }
    }
    graph.setEdge(source, target, { width, height, labelpos: "c" }, String(index));
  });
  layout(graph);

  for (const reference of graph.edges()) {
    if (reference.v === reference.w) continue;
    const route = graph.edge(reference);
    const edge = input.edges[Number(reference.name)];
    const source = graph.node(reference.v);
    const target = graph.node(reference.w);
    const points = route.points ?? [];
    // Adjacent ranks share a central port. Preserve Dagre's detours around intermediate nodes.
    if (
      points.length === 3 &&
      (!edge?.label || horizontal) &&
      source.x != null &&
      target.x != null &&
      source.y != null &&
      target.y != null
    ) {
      if (horizontal && source.x < target.x) {
        points[0] = { x: source.x + source.width / 2, y: source.y };
        points[2] = { x: target.x - target.width / 2 - 2, y: target.y };
      } else if (!horizontal && source.y < target.y) {
        points[0] = { x: source.x, y: source.y + source.height / 2 };
        points[2] = { x: target.x, y: target.y - target.height / 2 - 2 };
      }
    }
  }
  if (wrap && (graph.graph().width ?? 0) > input.width) {
    wrapGraph(graph, input.width, input.height, tight ? 6 : 16);
  }

  const boxes = new Map<string, { left: number; top: number; width: number }>();
  for (const [id, key] of keys) {
    const node = graph.node(key);
    boxes.set(id, {
      left: (node.x ?? 0) - node.width / 2,
      top: (node.y ?? 0) - node.height / 2,
      width: node.width,
    });
  }
  const routes = graph.edges().map((reference) => {
    const route = graph.edge(reference);
    const edge = input.edges[Number(reference.name)];
    const source = graph.node(reference.v);
    if (reference.v === reference.w) {
      const direction = wrap && (route.y ?? 0) < (source.y ?? 0) ? -1 : 1;
      return {
        edge,
        name: reference.name,
        path: loopPath(source, horizontal, input.edgeStyle, direction, depth),
        x: (route.x ?? 0) + (horizontal ? 0 : loopDepth / 2),
        y: (route.y ?? 0) + (horizontal ? (direction * depth) / 2 : 0),
      };
    }
    return {
      edge,
      name: reference.name,
      path: connectionPath(route, input.edgeStyle, horizontal),
      x: route.x,
      y: route.y,
    };
  });
  return {
    boxes,
    routes,
    maxLabelWidth,
    width: graph.graph().width ?? 0,
    height: graph.graph().height ?? 0,
  };
}

// Reflow each candidate at its actual width. A wider step can remove a line
// of text, while a narrower step can remove a whole row of the diagram.
export function fitWrap(
  input: Omit<LayoutInput, "sizes">,
  measure?: (nodeWidth: number, labelWidth: number) => BoxSizes,
) {
  const stepSpace = input.width - wrapLabelWidth - wrapLinkSpace;
  const preferredWidth = Math.min(160, Math.max(wrapMinNodeWidth, stepSpace));
  const labelSpace = input.width - wrapMinNodeWidth - wrapLinkSpace;
  const preferredLabel = Math.min(wrapLabelWidth, Math.max(64, labelSpace));
  if (!measure)
    return arrange({ ...input, sizes: new Map() }, true, preferredWidth, preferredLabel);
  const candidates = [
    [preferredWidth, preferredLabel],
    [160, 100],
    [144, 112],
    [128, 112],
    [112, 96],
    [172, 108],
    [184, 128],
    [208, 160],
    [120, 80],
    [96, 88],
  ] as const;
  let best: ReturnType<typeof arrange> | undefined;
  for (const [nodeWidth, labelWidth] of candidates) {
    const sizes = measure(nodeWidth, labelWidth);
    const measured = { ...input, sizes };
    if (!best) {
      best = arrange(measured, true, nodeWidth, labelWidth);
      if (best.width <= input.width && best.height <= input.height) return best;
    }
    const candidate = arrange(measured, true, nodeWidth, labelWidth, true);
    if (candidate.width <= input.width) {
      if (candidate.height <= input.height) return candidate;
      if (best.width > input.width || candidate.height < best.height) best = candidate;
    }
  }
  return best ?? null;
}

// Try to fit the diagram without making text tiny. A list retains explicit relationships.
export function computeLayout(input: LayoutInput) {
  if (!input.edges.length || input.width <= 0 || input.layout === "list") return null;
  if (input.layout === "wrap") return fitWrap(input);
  const available = input.width - (input.width < 600 ? 32 : 64);
  const horizontal =
    input.layout === "horizontal" ||
    (input.layout === "auto" && (input.width >= 680 || input.nodes.length === 1));
  if (horizontal) {
    const nodeWidth = input.spacious ? 204 : 196;
    let diagram = arrange(input, true, nodeWidth);
    if (diagram.width > available) {
      const columns = new Set([...diagram.boxes.values()].map((box) => box.left)).size;
      const shrinkBy = Math.ceil((diagram.width - available) / columns);
      diagram = arrange(input, true, Math.max(input.width < 840 ? 128 : 148, nodeWidth - shrinkBy));
    }
    if (diagram.width <= available || input.layout === "horizontal") return diagram;
  }
  const nodeWidth = Math.min(224, Math.max(140, available));
  let diagram = arrange(input, false, nodeWidth);
  if (diagram.width > available) {
    // A loop and its condition take a fixed amount of space beside the column.
    const hasLoop = input.edges.some((edge) => edge.source === edge.target);
    const narrower = hasLoop
      ? Math.floor(nodeWidth - (diagram.width - available))
      : Math.floor(224 * (available / diagram.width)) - 6;
    diagram = arrange(input, false, Math.max(120, narrower));
  }
  return diagram.width <= available || input.layout === "vertical" ? diagram : null;
}

function connectionPath(route: EdgeLabel, style: EdgeStyle, horizontal: boolean) {
  const points = route.points ?? [];
  const start = points[0];
  const end = points[points.length - 1];
  if (!start || !end) return "";
  if (points.length !== 3) {
    const move = `M ${start.x} ${start.y}`;
    return [move, ...points.slice(1).map((point) => `L ${point.x} ${point.y}`)].join(" ");
  }
  const { x, y, width } = route;
  // Keep the space Dagre assigned to branch conditions, including links running right to left.
  if (horizontal && x != null && y != null && width && y !== (start.y + end.y) / 2) {
    const halfWidth = start.x < end.x ? width / 2 : -width / 2;
    const before = segment(start, { x: x - halfWidth, y }, style, horizontal);
    const after = segment({ x: x + halfWidth, y }, end, style, horizontal);
    return `${before} ${after}`;
  }
  return segment(start, end, style, horizontal);
}

function segment(start: Point, end: Point, style: EdgeStyle, horizontal: boolean) {
  const move = `M ${start.x} ${start.y}`;
  const finish = `${end.x} ${end.y}`;
  if (style === "straight") return `${move} L ${finish}`;
  const middleX = (start.x + end.x) / 2;
  const middleY = (start.y + end.y) / 2;
  if (style === "step") {
    return horizontal
      ? `${move} H ${middleX} V ${end.y} H ${end.x}`
      : `${move} V ${middleY} H ${end.x} V ${end.y}`;
  }
  return horizontal
    ? `${move} C ${middleX} ${start.y}, ${middleX} ${end.y}, ${finish}`
    : `${move} C ${start.x} ${middleY}, ${end.x} ${middleY}, ${finish}`;
}
