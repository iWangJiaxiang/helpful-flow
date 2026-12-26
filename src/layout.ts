import {
  type EdgeLabel,
  Graph,
  type GraphLabel,
  layout,
  type NodeLabel,
  type Point,
} from "@dagrejs/dagre";
import type { EdgeStyle, FlowEdge, FlowLayout, FlowNode } from "./types.js";

interface LayoutInput {
  nodes: readonly FlowNode[];
  edges: readonly FlowEdge[];
  heights: ReadonlyMap<string, number>;
  width: number;
  layout: FlowLayout;
  compact: boolean;
  spacious?: boolean;
}

function labelWidth(label?: string) {
  if (!label) return 0;
  const letters = [...label].reduce(
    (total, char) => total + (char.charCodeAt(0) > 255 ? 13 : 7),
    0,
  );
  return Math.min(132, letters + 18);
}

function arrange(input: LayoutInput, horizontal: boolean, nodeWidth: number) {
  const graph = new Graph<GraphLabel, NodeLabel, EdgeLabel>({ multigraph: true });
  graph.setGraph({
    rankdir: horizontal ? "LR" : "TB",
    ranksep: horizontal ? (input.spacious ? 68 : input.width < 840 ? 33 : 46) : 32,
    nodesep: input.compact ? 14 : horizontal && input.spacious ? 68 : 20,
    edgesep: 12,
  });
  const keys = new Map<string, string>();
  input.nodes.forEach((node, index) => {
    const key = `step-${index}`;
    keys.set(node.id, key);
    graph.setNode(key, {
      width: nodeWidth,
      height: input.heights.get(node.id) ?? (input.compact ? 92 : 116),
    });
  });
  input.edges.forEach((edge, index) => {
    const source = keys.get(edge.source);
    const target = keys.get(edge.target);
    if (source && target) {
      graph.setEdge(
        source,
        target,
        {
          width: labelWidth(edge.label),
          height: edge.label ? 22 : 0,
          labelpos: "c",
        },
        String(index),
      );
    }
  });
  layout(graph);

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
        if (edge?.label) route.y = (source.y + target.y) / 2;
      } else if (!horizontal && source.y < target.y) {
        points[0] = { x: source.x, y: source.y + source.height / 2 };
        points[2] = { x: target.x, y: target.y - target.height / 2 - 2 };
      }
    }
    return { edge, name: reference.name, points, x: route.x, y: route.y, width: route.width };
  });
  return {
    boxes,
    routes,
    horizontal,
    width: graph.graph().width ?? 0,
    height: graph.graph().height ?? 0,
  };
}

// Try to fit the diagram without making text tiny. A list retains explicit relationships.
export function computeLayout(input: LayoutInput) {
  if (!input.edges.length || !input.width || input.layout === "list") return null;
  const available = input.width - (input.width < 600 ? 32 : 64);
  const horizontal =
    input.layout === "horizontal" || (input.layout === "auto" && input.width >= 680);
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
  let diagram = arrange(input, false, Math.min(224, Math.max(140, available)));
  if (diagram.width > available) {
    const scale = available / diagram.width;
    diagram = arrange(input, false, Math.max(120, Math.floor(224 * scale) - 6));
  }
  return diagram.width <= available || input.layout === "vertical" ? diagram : null;
}

export function connectionPath(points: readonly Point[], style: EdgeStyle, horizontal: boolean) {
  const start = points[0];
  const end = points[points.length - 1];
  if (!start || !end) return "";
  const move = `M ${start.x} ${start.y}`;
  const finish = `${end.x} ${end.y}`;
  if (points.length === 3 && style === "straight") return `${move} L ${finish}`;
  if (points.length === 3) {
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
  return [move, ...points.slice(1).map((point) => `L ${point.x} ${point.y}`)].join(" ");
}
