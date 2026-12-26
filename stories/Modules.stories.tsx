import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import archive from "../examples/dsl/archive.module.json";
import creation from "../examples/dsl/creation.flow.json";
import forest from "../examples/dsl/forest.appearance.json";
import { compileAppearance, compileFlow } from "../src/dsl.js";
import { type FlowAppearance, HelpfulFlow, InlineHelpfulFlow } from "../src/index.js";

const writing = compileFlow(creation);
const collection = compileFlow({
  ...creation,
  modules: [...creation.modules, archive],
  paths: [...creation.paths, "edit:publish -> archive:collect"],
});

const meta = { title: "HelpfulFlow/模块复用" } satisfies Meta;
export default meta;

function InlineDemo({ linked, appearance }: { linked: boolean; appearance?: FlowAppearance }) {
  const flow = linked ? collection : writing;
  const [currentId, setCurrentId] = useState<string | undefined>(flow.currentId);
  const shared = {
    ...flow,
    appearance: appearance ?? flow.appearance,
    currentId,
    navigate: (_href: string, node: { id: string }) => setCurrentId(node.id),
  };
  return (
    <main className="story-page">
      <header>
        <h1>{flow.nodes.find((step) => step.id === currentId)?.label}</h1>
        <HelpfulFlow {...shared} />
      </header>
      <p>选择步骤后，标题、常驻流程与弹层共享当前页面。导航只更新本地状态。</p>
      <InlineHelpfulFlow {...shared} />
    </main>
  );
}

export const Inline: StoryObj = {
  name: "内嵌图与弹层",
  render: () => <InlineDemo linked={false} />,
};
export const Linked: StoryObj = {
  name: "拼接归档模块",
  render: () => <InlineDemo linked appearance={compileAppearance(forest)} />,
};
