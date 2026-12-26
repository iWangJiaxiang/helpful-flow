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
      <p>点「打开导航」选一个步骤。这里用自己的按钮打开流程图，用 navigate 更新页面标题。</p>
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
            locked ? <span>还有草稿没保存。按 Esc 返回，取消勾选后再试。</span> : defaultContent
          }
        />
      </header>
      <label>
        <input type="checkbox" checked={locked} onChange={() => setLocked(!locked)} />
        有未保存的草稿
      </label>
      <p>
        搜 draft 可以按步骤 ID 找到「起草稿件」。勾选上面的选项时，onSelect 会返回
        false，让你留在当前页。
      </p>
    </main>
  );
}

export const Controlled: Story = {
  name: "受控模式与外部入口",
  render: () => <ControlledExample />,
};
export const Guard: Story = { name: "拦截跳转与自定义搜索", render: () => <GuardExample /> };
