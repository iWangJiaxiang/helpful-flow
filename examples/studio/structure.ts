import type { CompiledFlow, FlowModule, FlowStep, ModularFlowDefinition } from "../../src/dsl.js";
import type { FlowEdge } from "../../src/index.js";
import type { Source } from "./files.js";

function explicitPath({ source, target, label, dashed }: FlowEdge) {
  return { from: source, to: target, label, dashed };
}

// Include local routes declared in the parent, even when they occur within a
// longer chain crossing module boundaries. Only actual bridges stay outside.
function localModule(
  id: string,
  nodes: readonly FlowStep[],
  edges: readonly FlowEdge[],
): FlowModule {
  const prefix = `${id}:`;
  const steps = nodes
    .filter((node) => node.id.startsWith(prefix))
    .map((node) => ({ ...node, id: node.id.slice(prefix.length) }));
  const paths = edges
    .filter((edge) => edge.source.startsWith(prefix) && edge.target.startsWith(prefix))
    .map((edge) => ({
      ...explicitPath(edge),
      from: edge.source.slice(prefix.length),
      to: edge.target.slice(prefix.length),
    }));
  return { id, steps, paths };
}

export function asModularFlow(source: Source, flow: CompiledFlow): ModularFlowDefinition {
  if ("modules" in source) {
    if (!source.paths?.length) return source;
    return splitGraph(source, flow.nodes, flow.edges);
  }
  const { steps, paths, currentId, ...settings } = source;
  // The full module:step ID must fit the same 64 characters as a flat ID.
  const id = steps.some((step) => step.id.length > 59) ? "m" : "main";
  return {
    ...settings,
    currentId: currentId ? `${id}:${currentId}` : undefined,
    modules: [{ id, steps, paths }],
  };
}

function splitGraph(
  source: ModularFlowDefinition,
  nodes: readonly FlowStep[],
  edges: readonly FlowEdge[],
): ModularFlowDefinition {
  const moduleIds = new Set(source.modules.map((group) => group.id));
  for (const node of nodes) moduleIds.add(node.id.slice(0, node.id.indexOf(":")));
  const modules = Array.from(moduleIds, (id) => localModule(id, nodes, edges));
  const bridges = edges.filter((edge) => edge.source.split(":")[0] !== edge.target.split(":")[0]);
  return { ...source, modules, paths: bridges.map(explicitPath) };
}

// Start from the complete graph, including hidden steps. A deletion must not
// connect the two sides of a former sequence or discard a hidden route.
export function editGraph(
  source: Source,
  nodes: readonly FlowStep[],
  edges: readonly FlowEdge[],
): Source {
  const currentId = nodes.some((node) => node.id === source.currentId)
    ? source.currentId
    : undefined;
  if ("steps" in source) {
    return { ...source, currentId, steps: nodes, paths: edges.map(explicitPath) };
  }

  return splitGraph({ ...source, currentId }, nodes, edges);
}

export function removeStep(source: Source, flow: CompiledFlow, stepId: string) {
  const nodes = flow.nodes.filter((node) => node.id !== stepId);
  const edges = flow.edges.filter((edge) => edge.source !== stepId && edge.target !== stepId);
  return editGraph(source, nodes, edges);
}
