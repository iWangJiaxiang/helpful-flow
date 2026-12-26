"use client";

import { useState } from "react";
import { type FlowNode, type FlowTheme, InlineHelpfulFlow } from "../src/index.js";
import example from "./writing.en.json";
import "../styles.css";

const edges = [
  { source: "draft", target: "edit" },
  { source: "draft", target: "polish" },
  { source: "edit", target: "publish" },
  { source: "polish", target: "publish" },
];

export function WritingGuide({
  theme = "system",
  labels = example,
}: {
  theme?: FlowTheme;
  labels?: typeof example;
}) {
  const nodes: FlowNode[] = [
    { id: "draft", label: labels.draft, symbol: "sparkles", tone: "accent" },
    { id: "edit", label: labels.edit, symbol: "pen", tone: "rose" },
    { id: "polish", label: labels.polish, symbol: "wand", tone: "violet" },
    { id: "publish", label: labels.publish, symbol: "send", tone: "green" },
  ];
  const [currentId, setCurrentId] = useState("draft");
  return (
    <InlineHelpfulFlow
      locale={labels.locale}
      title={labels.title}
      nodes={nodes}
      edges={edges}
      currentId={currentId}
      onSelect={(node) => setCurrentId(node.id)}
      theme={theme}
      appearance={{ skin: "soft", nodeRadius: 12 }}
      showHeader={false}
      searchable={false}
      renderFooter={() => null}
    />
  );
}
