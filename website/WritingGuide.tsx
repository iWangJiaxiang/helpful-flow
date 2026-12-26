"use client";

import { useState } from "react";
import { type FlowNode, type FlowTheme, InlineHelpfulFlow } from "../src/index.js";
import "../styles.css";

const nodes: FlowNode[] = [
  { id: "draft", label: "生成初稿", symbol: "sparkles", tone: "accent" },
  { id: "edit", label: "手动编辑", symbol: "pen", tone: "rose" },
  { id: "polish", label: "AI 润色", symbol: "wand", tone: "violet" },
  { id: "publish", label: "发布文章", symbol: "send", tone: "green" },
];

const edges = [
  { source: "draft", target: "edit" },
  { source: "draft", target: "polish" },
  { source: "edit", target: "publish" },
  { source: "polish", target: "publish" },
];

export function WritingGuide({ theme = "system" }: { theme?: FlowTheme }) {
  const [currentId, setCurrentId] = useState("draft");
  return (
    <InlineHelpfulFlow
      title="文章发布流程"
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
