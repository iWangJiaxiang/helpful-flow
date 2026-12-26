import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { action } from "storybook/actions";
import purchase from "../examples/generated/purchase.js";
import { HelpfulFlowStudio } from "../examples/HelpfulFlowStudio.js";
import { HelpfulFlow } from "../src/index.js";
import { RemoteHelpfulFlow } from "../src/RemoteHelpfulFlow.js";

const sources = {
  purchase: "./flows/purchase.flow.json",
  creation: "./flows/creation.flow.json",
  publishing: "./flows/publishing.flow.json",
  missing: "./flows/missing.flow.json",
};

interface DynamicProps {
  source: keyof typeof sources;
  preload: boolean;
}

function DynamicDemo({ source, preload }: DynamicProps) {
  const [lastHref, setLastHref] = useState("");
  const [error, setError] = useState("");
  return (
    <main className="story-page">
      <small>GET　{sources[source]}</small>
      <header>
        <h1>动态加载</h1>
        <RemoteHelpfulFlow
          src={sources[source]}
          preload={preload}
          onLoadError={(reason) => {
            action("onLoadError")(reason.message);
            setError(reason.message);
          }}
          navigate={(href) => {
            action("navigate")(href);
            setLastHref(href);
          }}
        />
      </header>
      <p>
        默认首次打开时获取配置。通过 Controls 更换来源或开启预加载，选择 missing
        体验加载失败与重试。
      </p>
      <p>成功后，同一实例再次打开会复用结果。可在浏览器网络面板观察 GET 请求。</p>
      {lastHref && <p>最近一次导航　{lastHref}</p>}
      {error && <p>上一次加载错误　{error}</p>}
    </main>
  );
}

function StaticDemo() {
  const [current, select] = useState<string>(purchase.currentId);
  return (
    <main className="story-page">
      <small>examples/generated/purchase.ts</small>
      <header>
        <h1>{purchase.nodes.find((node) => node.id === current)?.label}</h1>
        <HelpfulFlow
          {...purchase}
          defaultOpen
          currentId={current}
          navigate={(href, node) => {
            action("navigate")(href);
            select(node.id);
          }}
        />
      </header>
      <p>
        从同一份采购 DSL 预编译出 TypeScript
        模块。打开时直接使用模块中的节点和连线，无需获取配置文件。
      </p>
    </main>
  );
}

const meta = { title: "HelpfulFlow/DSL 接入" } satisfies Meta<DynamicProps>;
export default meta;

export const Workbench: StoryObj = {
  name: "编辑与导出",
  render: () => <HelpfulFlowStudio />,
};

export const Dynamic: StoryObj<DynamicProps> = {
  name: "动态加载",
  args: { source: "purchase", preload: false },
  argTypes: {
    source: { control: "select", options: Object.keys(sources) },
    preload: { control: "boolean" },
  },
  render: (args) => <DynamicDemo {...args} />,
};

export const Precompiled: StoryObj = {
  name: "静态预编译",
  render: () => <StaticDemo />,
};
