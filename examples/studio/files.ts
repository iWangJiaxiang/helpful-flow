import {
  type CompiledFlow,
  type FlowDefinition,
  type FlowModule,
  type ModularFlowDefinition,
  serializeFlow,
} from "../../src/dsl.js";
import type { FlowAppearance } from "../../src/index.js";
import creation from "../dsl/creation.flow.json";
import delivery from "../dsl/delivery.flow.json";
import publishing from "../dsl/publishing.flow.json";
import purchase from "../dsl/purchase.flow.json";
import retry from "../dsl/retry.flow.json";

import type { Language } from "../language.js";
import { sampleText } from "../samples.js";

export type Source = FlowDefinition | ModularFlowDefinition;

export function examplesFor(language: Language) {
  return Object.entries({ creation, purchase, publishing, retry, delivery }).map(
    ([id, example]) => {
      // The repository schema URL is not portable in exported files.
      const { $schema, ...data } = example;
      const source = sampleText(data, language);
      const name: string = JSON.parse(source).title;
      return { id, name, source, original: source, customContent: false };
    },
  );
}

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

export function reactExample(flow: CompiledFlow, inline: boolean, locale: string) {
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
      locale="${locale}"
      currentId={currentId}
      onSelect={(node) => setCurrentId(node.id)}
    />
  );
}
`;
}
