import type { EdgeLabel, Graph, GraphLabel, NodeLabel, Point } from "@dagrejs/dagre";

interface Crossing {
  from: Point;
  to: Point;
  upper: Point;
  lower: Point;
}

interface Column {
  left: number;
  right: number;
  top: number;
  bottom: number;
  items: (Partial<Point> & { height?: number })[];
  crossings: Crossing[];
}

interface Row {
  first: number;
  last: number;
  top: number;
  bottom: number;
  inset: number;
  width: number;
}

const laneWidth = 8;

function gutter(column: Column | undefined) {
  return column ? 16 + laneWidth * Math.max(0, column.crossings.length - 1) : 0;
}

// Keep the best way to reach each column, so one wide fork needn't force
// every row to be as tall as the fork. Prefer breaks outside branches.
function planRows(columns: Column[], width: number, minimumGap: number, balance: boolean) {
  const empty = { rows: [] as Row[], height: 0, cost: 0 };
  const plans = [empty];
  for (const [last, end] of columns.entries()) {
    let top = end.top;
    let bottom = end.bottom;
    let best = { rows: [] as Row[], height: Infinity, cost: Infinity };
    for (let first = last; first >= 0; first--) {
      const start = columns[first];
      const previous = plans[first];
      if (!start || !previous) continue;
      const inset = gutter(columns[first - 1]);
      const exit = last === columns.length - 1 ? 0 : gutter(end);
      const span = inset + end.right - start.left + exit;
      top = Math.min(top, start.top);
      bottom = Math.max(bottom, start.bottom);
      if (span > width && first !== last) continue;
      const rowHeight = bottom - top + (first ? minimumGap : 0);
      const extraTurns = Math.max(0, end.crossings.length - 1);
      const penalty = balance ? 48 * extraTurns + 100 * (1 - span / width) ** 2 : 0;
      const cost = previous.cost + rowHeight + penalty;
      if (cost < best.cost) {
        const row = { first, last, top, bottom, inset, width: span };
        best = { rows: [...previous.rows, row], height: previous.height + rowHeight, cost };
      }
    }
    plans.push(best);
  }
  return plans.at(-1) ?? empty;
}

// A long link may originally meet the top or bottom edge. After a turn
// it approaches horizontally and must meet the side facing the bend.
function faceBend(point: Point, node: NodeLabel, turnX: number, offset?: number) {
  if (node.x == null || node.y == null) return;
  const direction = Math.sign(turnX - node.x);
  point.x = node.x + direction * (node.width / 2 + 2);
  if (offset != null) {
    point.y = node.y + offset;
    return;
  }
  const limit = node.height / 4;
  point.y = Math.max(node.y - limit, Math.min(point.y, node.y + limit));
}

// The outer lane leaves first and arrives last. Give connectors on the
// same side of a node separate ports in that order, including return paths.
function spreadPorts(
  points: Point[],
  endpoints: Map<Point, NodeLabel>,
  offsets: Map<Point, number>,
) {
  const groups = new Map<NodeLabel, Point[]>();
  for (const point of points) {
    const node = endpoints.get(point);
    if (!node) continue;
    const group = groups.get(node);
    if (group) group.push(point);
    else groups.set(node, [point]);
  }
  for (const [node, group] of groups) {
    if (group.length < 2) continue;
    const spacing = Math.min(12, (node.height * 0.6) / (group.length - 1));
    const middle = (group.length - 1) / 2;
    for (const [index, point] of group.entries()) offsets.set(point, (index - middle) * spacing);
  }
}

// A return link can leave room for a branch that now lives on a different row.
// Remove only empty horizontal strips. Move ports and labels with their nodes.
function closeGaps(row: Row, columns: Column[], gap: number) {
  const bands = columns.flatMap((column) =>
    column.items.map((item) => {
      const center = item.y ?? 0;
      const radius = (item.height ?? 4) / 2;
      return { item, top: center - radius, bottom: center + radius };
    }),
  );
  bands.sort((left, right) => left.top - right.top);
  let bottom = row.top;
  let removed = 0;
  for (const band of bands) {
    removed += Math.max(0, band.top - bottom - gap);
    bottom = Math.max(bottom, band.bottom);
    if (band.item.y != null) band.item.y -= removed;
  }
  row.bottom -= removed;
  return removed;
}

// Fold the measured LR graph at rank boundaries. A condition and its
// incoming line travel with the column to the left of the break.
export function wrapGraph(
  graph: Graph<GraphLabel, NodeLabel, EdgeLabel>,
  width: number,
  height: number,
  minimumGap: number,
) {
  const nodes = graph.nodes().map((key) => graph.node(key));
  const columns: Column[] = [];
  for (const node of nodes.sort((left, right) => (left.x ?? 0) - (right.x ?? 0))) {
    const left = (node.x ?? 0) - node.width / 2;
    const top = (node.y ?? 0) - node.height / 2;
    const column = columns.at(-1);
    if (column?.left === left) {
      column.top = Math.min(column.top, top);
      column.bottom = Math.max(column.bottom, top + node.height);
      column.items.push(node);
    } else {
      columns.push({
        left,
        right: left + node.width,
        top,
        bottom: top + node.height,
        items: [node],
        crossings: [],
      });
    }
  }

  const rightToLeft = [...columns].reverse();
  function include(item: Partial<Point> & { width?: number; height?: number }) {
    if (item.x == null || item.y == null) return;
    // Arrowheads stop two pixels before the target.
    const left = item.x + 2;
    const column = rightToLeft.find((candidate) => candidate.left <= left);
    if (!column) return;
    const halfHeight = (item.height ?? 4) / 2;
    const halfWidth = (item.width ?? 0) / 2;
    column.items.push(item);
    column.right = Math.max(column.right, item.x + halfWidth);
    column.top = Math.min(column.top, item.y - halfHeight);
    column.bottom = Math.max(column.bottom, item.y + halfHeight);
    return column;
  }

  const endpoints = new Map<Point, NodeLabel>();
  for (const reference of graph.edges()) {
    const route = graph.edge(reference);
    include(route);
    if (reference.v === reference.w) continue;
    const first = route.points?.[0];
    const last = route.points?.at(-1);
    if (first) endpoints.set(first, graph.node(reference.v));
    if (last) endpoints.set(last, graph.node(reference.w));
    let previous: Point | undefined;
    let previousColumn: Column | undefined;
    for (const point of route.points ?? []) {
      const column = include(point);
      if (previous && previousColumn && column && column !== previousColumn) {
        const forward = previous.x < point.x;
        const boundary = forward ? previousColumn : column;
        boundary.crossings.push({
          from: previous,
          to: point,
          upper: forward ? previous : point,
          lower: forward ? point : previous,
        });
      }
      previous = point;
      previousColumn = column;
    }
  }

  let plan = planRows(columns, width, minimumGap, true);
  if (plan.height > height) plan = planRows(columns, width, minimumGap, false);
  if (plan.height > height) {
    for (const row of plan.rows) {
      plan.height -= closeGaps(row, columns.slice(row.first, row.last + 1), minimumGap);
    }
  }
  const canvasWidth = Math.max(...plan.rows.map((row) => row.width));
  const spare = Math.max(0, height - plan.height);
  const gap = minimumGap + Math.min(24, Math.floor(spare / Math.max(1, plan.rows.length - 1)));
  const bends = new Map<Point, { x: number; to: Point }>();
  let offset = 0;
  for (const [index, row] of plan.rows.entries()) {
    const reverse = index % 2 === 1;
    const start = columns[row.first];
    if (!start) continue;
    const indent = (canvasWidth - row.width) / 2;
    // Rotate alternate rows to keep parallel lanes in order around the bend.
    for (const column of columns.slice(row.first, row.last + 1)) {
      for (const item of column.items) {
        const distance = (item.x ?? 0) - start.left + row.inset + indent;
        item.x = reverse ? canvasWidth - distance : distance;
        item.y = offset + (reverse ? row.bottom - (item.y ?? 0) : (item.y ?? 0) - row.top);
      }
    }
    offset += row.bottom - row.top + gap;
  }

  // Both rows must be rotated before comparing their vertical lane order.
  const portOffsets = new Map<Point, number>();
  for (const [index, row] of plan.rows.entries()) {
    const crossings = columns[row.last]?.crossings;
    if (!crossings?.length) continue;
    const reverse = index % 2 === 1;
    crossings.sort((left, right) => left.upper.y - right.upper.y || right.lower.y - left.lower.y);
    spreadPorts(
      crossings.map((turn) => turn.upper),
      endpoints,
      portOffsets,
    );
    spreadPorts(crossings.map((turn) => turn.lower).reverse(), endpoints, portOffsets);
    for (const [lane, { from, to }] of crossings.entries()) {
      const margin = 2 + lane * laneWidth;
      bends.set(from, { x: reverse ? margin : canvasWidth - margin, to });
    }
  }
  for (const reference of graph.edges()) {
    const route = graph.edge(reference);
    if (reference.v === reference.w) continue;
    route.points = route.points?.flatMap((point, index, points) => {
      const bend = bends.get(point);
      if (!bend) return point;
      if (index === 0) faceBend(point, graph.node(reference.v), bend.x, portOffsets.get(point));
      if (index === points.length - 2)
        faceBend(bend.to, graph.node(reference.w), bend.x, portOffsets.get(bend.to));
      // Approach a condition at its near edge so a steep fork clears the other labels.
      for (const anchor of [point, bend.to]) {
        if (route.width && anchor.x === route.x && anchor.y === route.y) {
          anchor.x -= (Math.sign(bend.x - anchor.x) * route.width) / 2;
        }
      }
      return [point, { x: bend.x, y: point.y }, { x: bend.x, y: bend.to.y }];
    });
  }
  graph.graph().width = canvasWidth;
  graph.graph().height = offset - gap;
}
