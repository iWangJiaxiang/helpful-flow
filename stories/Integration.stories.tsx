import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { exampleFlow } from "../examples/flows.js";
import { HelpfulFlow, matchesNode } from "../src/index.js";

const meta = { title: "HelpfulFlow/宿主集成" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function ControlledExample() {
  const [open, setOpen] = useState(false);
  const [currentId, setCurrentId] = useState("people");
  const flow = exampleFlow("workspace");
  return (
    <main className="story-page">
      <header>
        <h1>{flow.nodes.find((node) => node.id === currentId)?.label}</h1>
        <button
          className="story-launch"
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          打开导航
        </button>
      </header>
      <p>由外部按钮控制打开与关闭，使用 navigate 接管路由。</p>
      <HelpfulFlow
        {...flow}
        open={open}
        onOpenChange={setOpen}
        currentId={currentId}
        trigger={false}
        navigate={(_href, node) => setCurrentId(node.id)}
      />
    </main>
  );
}

function GuardExample() {
  const [locked, setLocked] = useState(true);
  const [page, setPage] = useState("编辑校对");
  const flow = exampleFlow("publishing");
  return (
    <main className="story-page">
      <header>
        <h1>{page}</h1>
        <HelpfulFlow
          {...flow}
          currentId={flow.nodes.find((node) => node.label === page)?.id}
          onSelect={(node) => {
            if (locked) return false;
            setPage(node.label);
            return true;
          }}
          navigate={(href) => {
            window.location.hash = href;
          }}
          filter={(node, query) => node.id.startsWith(query) || matchesNode(node, query)}
          renderFooter={({ defaultContent }) =>
            locked ? <span>请先保存草稿。按 Esc 返回编辑页。</span> : defaultContent
          }
        />
      </header>
      <label>
        <input type="checkbox" checked={locked} onChange={() => setLocked(!locked)} />
        有未保存的草稿
      </label>
      <p>勾选时，onSelect 返回 false 阻止跳转。输入 draft 可通过节点 ID 搜索。</p>
    </main>
  );
}

export const Controlled: Story = {
  name: "受控模式与外部入口",
  render: () => <ControlledExample />,
};
export const Guard: Story = { name: "拦截跳转与自定义搜索", render: () => <GuardExample /> };
