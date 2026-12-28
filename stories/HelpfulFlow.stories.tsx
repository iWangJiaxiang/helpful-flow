import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpRight, Waypoints } from "lucide-react";
import { useState } from "react";
import { action } from "storybook/actions";
import { exampleFlow, type Scenario } from "../examples/flows.js";
import { type FlowNode, HelpfulFlow, type HelpfulFlowProps } from "../src/index.js";

type PlaygroundProps = Omit<HelpfulFlowProps, "title" | "nodes"> & {
  scenario: Scenario;
  accent?: string;
  cornerRadius: number;
  lineWidth: number;
  title?: string;
  nodes?: FlowNode[];
};

function Playground({ scenario, accent, cornerRadius, lineWidth, ...props }: PlaygroundProps) {
  const english = props.locale === "en";
  const flow = exampleFlow(scenario, english);
  const [selected, setSelected] = useState<string>();
  const nodes = props.nodes ?? flow.nodes;
  const current =
    nodes.find((node) => node.id === selected) ??
    nodes.find((node) => node.id === props.currentId) ??
    nodes[1] ??
    nodes[0];
  return (
    <main className="story-page">
      <small>HelpfulFlow　/　{props.title ?? flow.title}</small>
      <header>
        <h1>{current?.label ?? (english ? "Workspace" : "工作台")}</h1>
        <HelpfulFlow
          {...flow}
          {...props}
          nodes={nodes}
          currentId={current?.id}
          tokens={{
            "node-radius": `${cornerRadius}px`,
            "edge-width": `${lineWidth}px`,
            ...props.tokens,
            ...(accent ? { accent } : {}),
          }}
          onSelect={(node) => {
            action("onSelect")(node.id);
            if (props.onSelect?.(node) === false) return false;
            setSelected(node.id);
            return true;
          }}
          navigate={(href) => action("navigate")(href)}
          onOpenChange={action("onOpenChange")}
          onQueryChange={action("onQueryChange")}
        />
      </header>
      <p>
        {english
          ? "Pick a step and watch the page title change. Open Actions to see which link you followed."
          : "点一个步骤，页面标题会跟着变。在 Controls 里调样式，到 Actions 看刚才打开了哪个地址。"}
      </p>
    </main>
  );
}

const meta = {
  title: "HelpfulFlow/交互体验",
  component: Playground,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "点标题旁的「业务流程」，选一个步骤。再打开流程图，看看「当前」移到了哪里。想换个例子或切换语言，在 Controls 里调整。",
      },
    },
  },
  args: {
    scenario: "procurement",
    defaultOpen: true,
    locale: "zh-CN",
    theme: "light",
    density: "comfortable",
    layout: "auto",
    edgeStyle: "curve",
    cornerRadius: 12,
    lineWidth: 1.65,
    animateEdges: false,
    openOnHover: true,
    hoverDelay: 420,
    hotkey: "k",
    searchable: true,
    showViewToggle: true,
    closeOnSelect: true,
  },
  argTypes: {
    scenario: {
      control: "select",
      options: ["procurement", "publishing", "workspace"],
      description: "业务示例",
    },
    theme: { control: "radio", options: ["system", "light", "dark"] },
    locale: { control: "radio", options: ["zh-CN", "en"] },
    density: { control: "radio", options: ["comfortable", "compact"] },
    layout: { control: "select", options: ["auto", "wrap", "horizontal", "vertical", "list"] },
    maxHeight: {
      control: { type: "number", min: 1, step: 1 },
      description: "折行时整个组件的高度上限，单位 px",
    },
    targetHeight: {
      control: { type: "number", min: 1, step: 1 },
      description: "折行布局的目标高度，单位 px",
    },
    edgeStyle: { control: "radio", options: ["curve", "step", "straight"] },
    accent: { control: "color", description: "设置 tokens.accent，留空时跟随主题" },
    cornerRadius: {
      control: { type: "range", min: 0, max: 24, step: 1 },
      description: "节点圆角，单位 px",
    },
    lineWidth: {
      control: { type: "range", min: 1, max: 4, step: 0.25 },
      description: "线宽，单位 px",
    },
    hoverDelay: {
      control: { type: "range", min: 100, max: 1200, step: 20 },
      description: "悬停延迟，单位 ms",
    },
    defaultOpen: { control: false, description: "第一次打开页面时是否显示流程图" },
    hotkey: { control: "text", description: "Ctrl / Cmd 加一个字母，留空禁用" },
    nodes: { control: false },
    trigger: { control: false },
    renderNode: { control: false },
    renderFooter: { control: false },
    onSelect: { control: false },
  },
} satisfies Meta<PlaygroundProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const PlaygroundDemo: Story = { name: "自由调试" };
export const PageTitle: Story = { name: "标题旁触发", args: { defaultOpen: false } };
export const Linear: Story = {
  name: "线性流程",
  args: { scenario: "publishing", edgeStyle: "step" },
};
export const DarkEnglish: Story = { name: "深色英文", args: { theme: "dark", locale: "en" } };
export const Permissions: Story = {
  name: "禁用与权限说明",
  args: { scenario: "workspace", animateEdges: true },
};
export const BranchLabels: Story = {
  name: "带条件的分支",
  args: {
    edges: [
      { source: "request", target: "review" },
      { source: "review", target: "contract", label: "大额" },
      { source: "review", target: "direct", label: "小额", dashed: true },
      { source: "contract", target: "receive" },
      { source: "direct", target: "receive" },
    ],
  },
};
export const CustomTheme: Story = {
  name: "品牌主题",
  args: {
    accent: "#14674d",
    cornerRadius: 4,
    edgeStyle: "step",
    density: "compact",
    tokens: { background: "#f2f8f4", border: "#c1dbce", radius: "10px", edge: "#80a897" },
    classNames: { panel: "story-forest" },
    styles: { title: { letterSpacing: "0.05em" } },
    trigger: (
      <button type="button">
        <Waypoints size={16} />
        查看路径
      </button>
    ),
  },
};
export const RichContent: Story = {
  name: "自定义节点与页脚",
  args: {
    renderNode: ({ node, current }) => (
      <span className="story-custom-copy">
        <small>{current ? "当前步骤" : "其他步骤"}</small>
        <strong>{node.label}</strong>
        <span>
          {node.description}
          <ArrowUpRight size={14} />
        </span>
      </span>
    ),
    renderFooter: ({ activeNode }) => <span>选中的步骤　{activeNode?.label ?? "—"}</span>,
  },
};
export const Independent: Story = { name: "并列入口", args: { edges: [], closeOnSelect: false } };
export const NoSearch: Story = {
  name: "纯流程图",
  args: { searchable: false, showViewToggle: false, renderFooter: () => null },
};
export const Empty: Story = { name: "暂无步骤", args: { nodes: [] } };
export const LongText: Story = {
  name: "窄屏与长文本",
  args: {
    tokens: { width: "390px" },
    nodes: [
      {
        id: "brief",
        label: "核对申请单",
        description: "确认本次申请的内容、预算、使用部门和期望交付日期。",
      },
      {
        id: "policy",
        label: "审核跨部门采购和财务合规要求",
        description: "检查预算科目并上传证明材料",
      },
      {
        id: "submit",
        label: "查看审批记录",
        description: "记录会随审批进展更新",
        status: "warning",
      },
    ],
    edges: [
      { source: "brief", target: "policy" },
      { source: "policy", target: "submit" },
    ],
  },
};
