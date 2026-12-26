# 集成指南

## 1. 从业务页面出发

给每个核心功能建立一张小图。先写“用户要去哪”和“在那里做什么”，再决定箭头方向。建议每张图围绕一个任务，常见规模约 4 到 7 个入口。权限不同、用词不同的项目可以共享类型和主题，分别维护业务数据。

```tsx
import { HelpfulFlow, type FlowEdge, type FlowNode } from "helpful-flow";
import "helpful-flow/styles.css";

type Destination = { section: "forms" | "orders" | "stock" };

const nodes: FlowNode<Destination>[] = [
  { id: "review", label: "采购审批", href: "/review", data: { section: "forms" } },
  { id: "direct", label: "直接采购", href: "/orders/direct", data: { section: "orders" } },
  { id: "contract", label: "合同采购", href: "/orders/contract", data: { section: "orders" } },
  { id: "receive", label: "收货入库", href: "/stock/incoming", data: { section: "stock" } },
];
const edges: FlowEdge[] = [
  { source: "review", target: "direct", label: "小额" },
  { source: "review", target: "contract", label: "大额" },
  { source: "direct", target: "receive" },
  { source: "contract", target: "receive" },
];

type ReviewProps = {
  currentId: string;
  push: (path: string) => void;
  canViewContract: boolean;
  canReceive: boolean;
};

export function ReviewFlow(props: ReviewProps) {
  const visibleSteps = nodes.map((node) => {
    if (node.id === "contract") return { ...node, hidden: !props.canViewContract };
    if (node.id === "receive") {
      return { ...node, disabled: !props.canReceive, disabledReason: "需要仓库登记权限" };
    }
    return node;
  });
  return (
    <HelpfulFlow
      title="采购入库流程"
      nodes={visibleSteps}
      edges={edges}
      currentId={props.currentId}
      navigate={(href) => props.push(href)}
    />
  );
}
```

`push` 可以是 React Router 的 `navigate` 或 Next.js 客户端路由的 `router.push`。TanStack Router 项目建议从业务 ID 映射到已声明的路由，在回调里调用类型化的 `navigate({ to, params, search })`。切换租户时用租户标识作为 React `key`，并传入新授权范围的数据。切换期间可以只渲染加载提示。

## 2. 受控入口和未保存内容

```tsx
import { useState } from "react";
import { HelpfulFlow, type FlowNode } from "helpful-flow";

export function EditorFlow({ dirty, steps }: { dirty: boolean; steps: FlowNode[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        查看发布流程
      </button>
      <HelpfulFlow
        title="内容发布流程"
        nodes={steps}
        trigger={false}
        open={open}
        onOpenChange={setOpen}
        onSelect={() => !dirty}
        renderFooter={({ defaultContent }) =>
          dirty ? <span>请按 Esc 返回编辑页，保存草稿后再离开。</span> : defaultContent
        }
      />
    </>
  );
}
```

这是同窗普通点击的示例。浏览器返回、右键或修饰键打开链接等路径，仍需宿主统一处理。异步确认时同步返回 `false`，保存待处理目标，让宿主在确认后关闭面板并导航。若需完全控制入口，可省略 `href`，通过 `onSelect` 根据 `node.id` 处理。

## 3. 让已有导航继续工作

- 普通链接优先设置 `href`，支持复制链接和浏览器原生新标签。动作型入口如打开抽屉使用无 `href` 节点。避免在选中时发起付款、删除、真实提交等有副作用的行为。
- 仅允许已知协议仍不足以保证目标可信。接口或模型数据应提供稳定业务 ID，由本地白名单映射到路由、图标和回调。不要执行字符串脚本、直接插入 HTML 或透传未验证的外部目标。
- 只保留目标需要的查询参数，如当前项目 ID。不要把登录凭据、无关对象 ID 和分页信息拼入下一页。
- 在服务端过滤不可见内容，再用 `hidden` 处理展示差异。禁用项仍会在 DOM 和搜索结果中出现，不能包含受保护的信息。目标接口必须独立检查授权。
- 全局快捷键只分配给当前页面的一个实例。已有命令菜单时沿用外部调度器，用受控 `open` 打开流程。多个实例同时挂载时请分配不同组合键。
- Next.js App Router 在客户端组件中声明回调和图标。服务端只传可序列化数据。样式在项目允许的全局样式入口引入一次。

## 4. 多语言和自定义搜索

```tsx
import { matchesNode } from "helpful-flow";

<HelpfulFlow
  locale="en"
  labels={{ trigger: "Process map", steps: (count) => count + " destinations" }}
  title="Editorial workflow"
  nodes={localizedNodes}
  filter={(node, query) => node.id.startsWith(query) || matchesNode(node, query)}
/>
```

`locale` 只切换内置界面文本。请用项目的翻译层生成 `localizedNodes`、边标签和标题。需要拼音时可在 `keywords` 添加完整拼音和常用缩写。搜索仅遍历可见节点。若接入统计，避免记录包含业务信息的原始查询。

## 5. 迁移已有图

保留原有数据读取、角色判断和路由封装，将业务图转换成 `FlowNode[]` 和 `FlowEdge[]`。将组件放入标题行，列表、仪表盘和表单留在原位置。先打通少量入口，确认旧深链、权限切换和草稿回退。对于实时状态图，将状态和观测时间由宿主写入渲染内容，未知状态不要误标为完成。更换皮肤时无需改动权限或导航代码。
