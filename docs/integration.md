# 接入现有应用

## 1. 从业务页面出发

先画一个任务。以采购为例，从创建申请到审批，再到收货入库。每一步都能打开一个页面。下面用 `currentId` 标出用户在哪一页，用 `navigate` 调用项目里的路由器。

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

`push` 可以是 React Router 的 `navigate` 或 Next.js 客户端路由的 `router.push`。TanStack Router 项目建议从业务 ID 映射到已声明的路由，在回调里调用类型化的 `navigate({ to, params, search })`。切换团队时，用团队 ID 作为 React `key`。先显示加载提示，拿到新团队有权查看的数据后再显示流程图。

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

上面的例子处理在当前标签页打开链接的情况。浏览器返回、另开标签和关闭页面时，继续用项目原有的草稿保护逻辑。如果要等用户在对话框里确认，先同步返回 `false`，记下想去的页面，等用户确认后再关闭流程图并跳转。也可以省略 `href`，直接在 `onSelect` 里根据 `node.id` 打开页面。

## 3. 让已有导航继续工作

- 打开页面时填 `href`，用户就能复制链接或在新标签页打开。要展开抽屉，用没有 `href` 的步骤和 `onSelect`。付款、删除等操作留在目标页上确认。
- 对接口或 AI 生成的图，用步骤 ID 从项目的路由表里查地址、图标和回调。把外部文本当成普通文字显示。参见[用 AI 画流程图](AI.md)。
- 跳转时带上目标页需要的参数，比如项目 ID。登录凭据留在会话里。
- 服务端先按权限筛选数据，每次请求再检查权限。`hidden` 控制图里显示哪些步骤，`disabled` 的步骤仍能被搜索到，可以用 `disabledReason` 解释原因。
- 同一组快捷键交给一个组件处理。如果 Ctrl + K 已经打开命令菜单，可以让菜单通过 `open` 打开流程图。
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

`locale` 决定按钮、搜索框和键盘提示用哪种语言，默认是中文。用项目的翻译文件生成 `localizedNodes`、连线文字和标题。想让用户搜拼音，可以把全拼和常用缩写放进 `keywords`。做搜索统计时记录命中的步骤 ID，原始搜索词里可能有个人信息。

## 5. 迁移已有图

先保留原有的数据请求、权限判断和路由，把其中几页写成 `FlowNode[]` 和 `FlowEdge[]`。把组件放在标题旁，试试旧链接能不能打开，切换角色后看到的步骤对不对，返回时草稿还在不在。要显示进度，用记录里的完成状态和更新时间。最后再把常用的一组步骤拆成[模块](modules.md)。
