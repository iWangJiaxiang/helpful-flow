import { type FlowAppearance, flowSymbols, flowTones } from "./appearance.js";
import { isLocalHref, sequenceEdges } from "./model.js";
import type { EdgeStyle, FlowEdge, FlowLayout, FlowNode, FlowTheme } from "./types.js";

export type FlowStep = Pick<
  FlowNode,
  | "id"
  | "label"
  | "description"
  | "keywords"
  | "href"
  | "disabled"
  | "disabledReason"
  | "hidden"
  | "symbol"
  | "tone"
  | "status"
>;

export type FlowPath = string | { from: string; to: string; label?: string; dashed?: boolean };

export interface FlowDefinition {
  $schema?: string;
  version: 1;
  title: string;
  currentId?: string;
  steps: readonly FlowStep[];
  paths?: readonly FlowPath[];
  layout?: FlowLayout;
  targetHeight?: number;
  maxHeight?: number;
  edgeStyle?: EdgeStyle;
  theme?: FlowTheme;
  density?: "comfortable" | "compact";
  appearance?: FlowAppearance;
}

/** Module-local step IDs are qualified as moduleId:stepId during compilation. */
export interface FlowModule {
  id: string;
  steps: readonly FlowStep[];
  paths?: readonly FlowPath[];
}

export interface ModularFlowDefinition extends Omit<FlowDefinition, "steps"> {
  modules: readonly FlowModule[];
}

export interface CompiledFlow
  extends Omit<FlowDefinition, "$schema" | "version" | "steps" | "paths"> {
  nodes: readonly FlowStep[];
  edges: readonly FlowEdge[];
}

type ErrorCode =
  "JSON" | "VERSION" | "FIELD" | "ID" | "REFERENCE" | "PATH" | "LINK" | "LIMIT" | "HTTP";

export class FlowDslError extends Error {
  constructor(
    public readonly code: ErrorCode,
    public readonly path: string,
    message: string,
  ) {
    super(`[${code}] ${path} · ${message}`);
    this.name = "FlowDslError";
  }
}

const maxBytes = 256 * 1024;
const identifier = /^[A-Za-z0-9_\u3400-\u9fff][A-Za-z0-9_.:\u3400-\u9fff-]{0,63}$/u;

function readObject(value: unknown, path: string, fields: readonly string[]) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new FlowDslError("FIELD", path, "Expected a JSON object.");
  }
  // Copy only own entries. Reject unknown properties before creating any component props.
  const entries = Object.entries(value);
  for (const [key] of entries) {
    if (!fields.includes(key)) throw new FlowDslError("FIELD", `${path}.${key}`, "Unknown field.");
  }
  return Object.fromEntries(entries) as Record<string, unknown>;
}

function readArray(value: unknown, path: string, limit: number): unknown[] {
  if (!Array.isArray(value)) throw new FlowDslError("FIELD", path, "Expected an array.");
  if (value.length > limit)
    throw new FlowDslError("LIMIT", path, `At most ${limit} items allowed.`);
  return Array.from(value);
}

function readText(value: unknown, path: string, limit: number) {
  if (typeof value !== "string" || !value.trim()) {
    throw new FlowDslError("FIELD", path, "Expected non-blank text.");
  }
  if (value.length > limit * 2 || [...value].length > limit) {
    throw new FlowDslError("LIMIT", path, `At most ${limit} characters allowed.`);
  }
  return value;
}

function readId(value: unknown, path: string) {
  if (typeof value !== "string" || !identifier.test(value)) {
    throw new FlowDslError(
      "ID",
      path,
      "Invalid step ID. Use 1–64 letters, digits, Chinese characters or _ . : -",
    );
  }
  return value;
}

function readFlag(value: unknown, path: string) {
  if (typeof value !== "boolean") throw new FlowDslError("FIELD", path, "Expected true or false.");
  return value;
}

function readChoice<const Choice extends string>(
  value: unknown,
  path: string,
  choices: readonly Choice[],
) {
  const choice = choices.find((item) => item === value);
  if (!choice) throw new FlowDslError("FIELD", path, `Expected one of ${choices.join(", ")}.`);
  return choice;
}

function readStep(value: unknown, path: string): FlowStep {
  const step = readObject(value, path, [
    "id",
    "label",
    "description",
    "keywords",
    "href",
    "hidden",
    "disabled",
    "disabledReason",
    "status",
    "symbol",
    "tone",
  ]);
  const node: FlowStep = {
    id: readId(step.id, `${path}.id`),
    label: readText(step.label, `${path}.label`, 80),
  };
  if ("href" in step) {
    const href = readText(step.href, `${path}.href`, 1024);
    if (!isLocalHref(href)) {
      throw new FlowDslError("LINK", `${path}.href`, "Use a local /path, ?query or #fragment.");
    }
    node.href = href;
  }
  if ("description" in step)
    node.description = readText(step.description, `${path}.description`, 300);
  if ("keywords" in step) {
    node.keywords = readArray(step.keywords, `${path}.keywords`, 16).map((keyword, position) =>
      readText(keyword, `${path}.keywords[${position}]`, 64),
    );
  }
  if ("hidden" in step) node.hidden = readFlag(step.hidden, `${path}.hidden`);
  if ("disabled" in step) node.disabled = readFlag(step.disabled, `${path}.disabled`);
  if ("disabledReason" in step)
    node.disabledReason = readText(step.disabledReason, `${path}.disabledReason`, 200);
  if ("symbol" in step) node.symbol = readChoice(step.symbol, `${path}.symbol`, flowSymbols);
  if ("tone" in step) node.tone = readChoice(step.tone, `${path}.tone`, flowTones);
  if ("status" in step)
    node.status = readChoice(step.status, `${path}.status`, ["done", "warning"]);
  return node;
}

function referencedId(value: unknown, path: string, ids: Set<string>) {
  const id = readId(value, path);
  if (!ids.has(id)) throw new FlowDslError("REFERENCE", path, `Unknown step "${id}".`);
  return id;
}

function readGraph(source: Record<string, unknown>) {
  const nodes: FlowStep[] = [];
  const ids = new Set<string>();
  const edges = new Map<string, FlowEdge>();

  function connect(edge: FlowEdge, path: string) {
    const key = `${edge.source} -> ${edge.target}`;
    const previous = edges.get(key);
    if (previous) {
      if (previous.label !== edge.label || Boolean(previous.dashed) !== Boolean(edge.dashed)) {
        throw new FlowDslError("PATH", path, `Conflicting declarations for ${key}.`);
      }
      return;
    }
    if (edges.size >= 128) {
      throw new FlowDslError("LIMIT", path, "At most 128 expanded edges allowed.");
    }
    edges.set(key, edge);
  }

  function addSteps(group: Record<string, unknown>, root: string, prefix = "") {
    const steps = readArray(group.steps, `${root}.steps`, 64 - nodes.length);
    const localIds = new Set<string>();
    for (const [index, value] of steps.entries()) {
      const path = `${root}.steps[${index}]`;
      const node = readStep(value, path);
      const id = readId(prefix + node.id, `${path}.id`);
      if (ids.has(id)) {
        throw new FlowDslError("ID", `${path}.id`, `Duplicate step "${id}".`);
      }
      ids.add(id);
      localIds.add(node.id);
      nodes.push({ ...node, id });
    }
    const addLocalEdge = (edge: FlowEdge, path: string) => {
      connect({ ...edge, source: prefix + edge.source, target: prefix + edge.target }, path);
    };
    if ("paths" in group) {
      readPaths(group.paths, root, localIds, addLocalEdge);
    } else {
      const sequence = Array.from(localIds, (id) => ({ id }));
      for (const edge of sequenceEdges(sequence)) addLocalEdge(edge, `${root}.steps`);
    }
  }

  if ("modules" in source) {
    if ("steps" in source) {
      throw new FlowDslError("FIELD", "$.steps", "Choose either steps or modules.");
    }
    const modules = readArray(source.modules, "$.modules", 64);
    const used = new Set<string>();
    for (const [index, value] of modules.entries()) {
      const root = `$.modules[${index}]`;
      const group = readObject(value, root, ["id", "steps", "paths"]);
      const id = readId(group.id, `${root}.id`);
      if (id.includes(":") || used.has(id)) {
        throw new FlowDslError("ID", `${root}.id`, "Expected a unique module ID without a colon.");
      }
      used.add(id);
      addSteps(group, root, `${id}:`);
    }
    // Only explicit bridges connect modules. Omitting paths never invents a route.
    if ("paths" in source) readPaths(source.paths, "$", ids, connect);
  } else {
    addSteps(source, "$");
  }
  return { nodes, edges: Array.from(edges.values()), ids };
}

function readPaths(
  value: unknown,
  root: string,
  ids: Set<string>,
  connect: (edge: FlowEdge, path: string) => void,
) {
  const paths = readArray(value, `${root}.paths`, 128);
  for (const [index, item] of paths.entries()) {
    const path = `${root}.paths[${index}]`;
    if (typeof item === "string") {
      const chain = readText(item, path, 4096).split("->");
      if (chain.length < 2)
        throw new FlowDslError("PATH", path, "Expected a chain such as a -> b.");
      let previous: string | undefined;
      for (const segment of chain) {
        const id = referencedId(segment.trim(), path, ids);
        if (previous !== undefined) connect({ source: previous, target: id }, path);
        previous = id;
      }
    } else {
      const link = readObject(item, path, ["from", "to", "label", "dashed"]);
      const edge: FlowEdge = {
        source: referencedId(link.from, `${path}.from`, ids),
        target: referencedId(link.to, `${path}.to`, ids),
      };
      if ("label" in link) edge.label = readText(link.label, `${path}.label`, 64);
      if ("dashed" in link) edge.dashed = readFlag(link.dashed, `${path}.dashed`);
      connect(edge, path);
    }
  }
}

function parseText(text: string): unknown {
  if (text.length > maxBytes || new TextEncoder().encode(text).length > maxBytes) {
    throw new FlowDslError("LIMIT", "$", "Flow source exceeds 256 KiB.");
  }
  try {
    return JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch (error) {
    const location =
      error instanceof Error ? error.message.match(/line \d+ column \d+/)?.[0] : undefined;
    throw new FlowDslError(
      "JSON",
      "$",
      location ? `Invalid JSON at ${location}.` : "Invalid JSON.",
    );
  }
}

/** Validate a standalone appearance file without evaluating arbitrary CSS. */
export function compileAppearance(input: unknown): FlowAppearance {
  return readAppearance(typeof input === "string" ? parseText(input) : input, "$");
}

function readAppearance(value: unknown, root: string): FlowAppearance {
  const source = readObject(value, root, [
    "skin",
    "theme",
    "density",
    "edgeStyle",
    "animateEdges",
    "accent",
    "nodeRadius",
    "grid",
  ]);
  const appearance: FlowAppearance = {};
  if ("skin" in source)
    appearance.skin = readChoice(source.skin, `${root}.skin`, ["soft", "minimal", "bold"]);
  if ("theme" in source)
    appearance.theme = readChoice(source.theme, `${root}.theme`, ["light", "dark", "system"]);
  if ("density" in source)
    appearance.density = readChoice(source.density, `${root}.density`, ["comfortable", "compact"]);
  if ("edgeStyle" in source)
    appearance.edgeStyle = readChoice(source.edgeStyle, `${root}.edgeStyle`, [
      "curve",
      "straight",
      "step",
    ]);
  if ("animateEdges" in source)
    appearance.animateEdges = readFlag(source.animateEdges, `${root}.animateEdges`);
  if ("grid" in source) appearance.grid = readFlag(source.grid, `${root}.grid`);
  if ("accent" in source) {
    if (typeof source.accent !== "string" || !/^#[0-9a-f]{6}$/i.test(source.accent)) {
      throw new FlowDslError("FIELD", `${root}.accent`, "Expected a six-digit hex color.");
    }
    appearance.accent = source.accent;
  }
  if ("nodeRadius" in source) {
    const radius = source.nodeRadius;
    if (typeof radius !== "number" || !Number.isInteger(radius) || radius < 0 || radius > 28) {
      throw new FlowDslError("FIELD", `${root}.nodeRadius`, "Expected an integer from 0 to 28.");
    }
    appearance.nodeRadius = radius;
  }
  return appearance;
}

/** Accept JSON text or a decoded JSON value. Returns serializable workflow props. */
export function compileFlow(input: unknown): CompiledFlow {
  const source = readObject(typeof input === "string" ? parseText(input) : input, "$", [
    "$schema",
    "version",
    "title",
    "currentId",
    "steps",
    "modules",
    "appearance",
    "paths",
    "layout",
    "targetHeight",
    "maxHeight",
    "edgeStyle",
    "theme",
    "density",
  ]);
  if (source.version !== 1)
    throw new FlowDslError("VERSION", "$.version", "Expected DSL version 1.");
  if ("$schema" in source) readText(source.$schema, "$.$schema", 1024);
  const title = readText(source.title, "$.title", 120);
  const { nodes, edges, ids } = readGraph(source);
  const flow: CompiledFlow = { title, nodes, edges };
  if ("appearance" in source) flow.appearance = readAppearance(source.appearance, "$.appearance");
  if ("currentId" in source) flow.currentId = referencedId(source.currentId, "$.currentId", ids);
  if ("layout" in source)
    flow.layout = readChoice(source.layout, "$.layout", [
      "auto",
      "wrap",
      "horizontal",
      "vertical",
      "list",
    ]);
  for (const field of ["targetHeight", "maxHeight"] as const) {
    if (!(field in source)) continue;
    const height = source[field];
    if (typeof height !== "number" || !Number.isInteger(height) || height < 1) {
      throw new FlowDslError("FIELD", `$.${field}`, "Expected a positive integer in pixels.");
    }
    flow[field] = height;
  }
  if ("theme" in source)
    flow.theme = readChoice(source.theme, "$.theme", ["light", "dark", "system"]);
  if ("edgeStyle" in source)
    flow.edgeStyle = readChoice(source.edgeStyle, "$.edgeStyle", ["curve", "straight", "step"]);
  if ("density" in source)
    flow.density = readChoice(source.density, "$.density", ["compact", "comfortable"]);
  return flow;
}

export type LoadFlowOptions = Pick<RequestInit, "signal" | "cache" | "credentials" | "headers">;

/** Fetch a trusted configuration URL. Limit the decoded body even for chunked responses. */
export async function loadFlow(
  url: string | URL,
  options: LoadFlowOptions = {},
): Promise<CompiledFlow> {
  const { signal, cache, credentials, headers } = options;
  const response = await fetch(url, { signal, cache, credentials, headers });
  if (!response.ok) {
    await response.body?.cancel();
    throw new FlowDslError("HTTP", "$", `Loading the flow failed (HTTP ${response.status}).`);
  }
  if (!response.body) throw new FlowDslError("JSON", "$", "Missing response body.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        throw new FlowDslError("LIMIT", "$", "Flow source exceeds 256 KiB.");
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  return compileFlow(text);
}

/** Emit a data-only module or JSON from validated props. The result never imports the DSL. */
export function serializeFlow(flow: CompiledFlow, format: "ts" | "mjs" | "json"): string {
  const json = JSON.stringify(flow, null, 2);
  if (format === "json") return `${json}\n`;
  if (format !== "ts" && format !== "mjs") throw new TypeError("Expected ts, mjs or json.");
  const literal = json
    .replaceAll("<", "\\u003c")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
  const suffix = format === "ts" ? " as const" : "";
  return `// Generated by helpful-flow. Edit the .flow.json source.\nexport default ${literal}${suffix};\n`;
}
