import {
  type CompiledFlow,
  type FlowDefinition,
  type FlowModule,
  type ModularFlowDefinition,
  serializeFlow,
} from "../../src/dsl.js";
import type { FlowAppearance } from "../../src/index.js";
import creation from "../dsl/creation.flow.json";
import publishing from "../dsl/publishing.flow.json";
import purchase from "../dsl/purchase.flow.json";

export type Source = FlowDefinition | ModularFlowDefinition;

function exampleText(example: typeof creation | typeof purchase | typeof publishing) {
  // The relative editor schema in the repository does not travel with downloaded files.
  const { $schema, ...source } = example;
  return JSON.stringify(source, null, 2);
}

export const examples = [
  { id: "creation", name: "AI 内容创作", source: exampleText(creation) },
  { id: "purchase", name: "采购入库流程", source: exampleText(purchase) },
  { id: "publishing", name: "内容发布流程", source: exampleText(publishing) },
];

export const maxSourceBytes = 256 * 1024;

export function formatSource(value: Source | FlowModule) {
  const text = JSON.stringify(value, null, 2);
  // Preserve readable source unless indentation would make a valid file too large.
  if (new TextEncoder().encode(text).length > maxSourceBytes) return JSON.stringify(value);
  return text;
}

export function download(filename: string, contents: string) {
  const file = new Blob([contents], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Normalize legacy overrides only when editing style, never when reading a source file.
export function readStyle(flow: CompiledFlow): FlowAppearance {
  const appearance = { ...flow.appearance };
  if (flow.theme) appearance.theme = flow.theme;
  if (flow.density) appearance.density = flow.density;
  if (flow.edgeStyle) appearance.edgeStyle = flow.edgeStyle;
  return appearance;
}

export function withStyle(source: Source, appearance: FlowAppearance): Source {
  const next = { ...source, appearance };
  delete next.theme;
  delete next.edgeStyle;
  delete next.density;
  return next;
}

export function reactExample(flow: CompiledFlow, inline: boolean) {
  const component = inline ? "InlineHelpfulFlow" : "HelpfulFlow";
  const data = serializeFlow(flow, "ts").replace(/^.*\nexport default /, "");
  return `"use client";

import { useState } from "react";
import { ${component} } from "helpful-flow";
import "helpful-flow/styles.css";

const flow = ${data}
export function Workflow() {
  const [currentId, setCurrentId] = useState<string | undefined>(${JSON.stringify(flow.currentId)});

  return (
    <${component}
      {...flow}
      currentId={currentId}
      onSelect={(node) => setCurrentId(node.id)}
    />
  );
}
`;
}
