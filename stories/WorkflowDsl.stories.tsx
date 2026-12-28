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
  retry: "./flows/retry.flow.json",
  delivery: "./flows/delivery.flow.json",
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
        第一次打开流程图时下载文件。在 Controls 里可以换文件或开启预加载。选 missing
        试试下载失败后怎么重新加载。
      </p>
      <p>打开浏览器的网络面板。下载成功后，关掉流程图再打开，看看有没有新的 GET 请求。</p>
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
        这里提前把采购流程编译成了 TypeScript 模块。打开流程图时，页面直接从模块里读取步骤和连线。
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
