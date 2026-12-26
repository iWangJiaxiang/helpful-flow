# 快速开始

HelpfulFlow 是一个 React 流程导航组件。用一张可交互的图，让用户看清自己在哪一步、接下来有哪些选择，以及从哪里进入。

<!-- live-flow -->

## 安装

在应用中使用相同主版本的 React 和 React DOM，支持 React 18.2 及以上的 18.x 和 React 19。

```sh
npm install helpful-flow
```

## 在标题旁添加入口

在应用入口加载一次样式。用 `currentId` 标出用户所在的位置，用 `href` 对接真实页面。用户可以点击节点，也可以搜索「校对」后按回车。

```tsx
import { HelpfulFlow, type FlowNode } from "helpful-flow";
import "helpful-flow/styles.css";

const steps: FlowNode[] = [
  { id: "draft", label: "生成初稿", href: "/draft" },
  { id: "review", label: "编辑校对", href: "/review" },
  { id: "publish", label: "发布文章", href: "/publish" },
];

export function EditorHeader() {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <h1>编辑校对</h1>
      <HelpfulFlow title="文章发布流程" nodes={steps} currentId="review" />
    </header>
  );
}
```

省略 `edges` 时，按节点顺序连接。传入空数组时，各步骤相互独立。有条件分支的流程可以在工作台里编辑，或按 [DSL 规范](DSL.md) 声明路径。

## 选择展示方式

| 使用场景 | 组件 | 导入路径 |
| --- | --- | --- |
| 在页面标题旁打开弹窗 | `HelpfulFlow` | `helpful-flow` |
| 在帮助页常驻显示 | `InlineHelpfulFlow` | `helpful-flow` |
| 打开时请求后台配置 | `RemoteHelpfulFlow` | `helpful-flow/remote` |

三个组件都支持搜索、当前步骤和自定义外观。使用前端路由时传入 `navigate`，未保存的草稿可以通过 `onSelect` 同步拦截跳转。查看[集成指南](integration.md)。

## 编辑自己的流程

打开工作台，从左上角的流程菜单新建一张图。在「内容」中添加步骤和分支，在「样式」中选择品牌颜色。点击节点试走，最后通过「获取代码」下载 React 组件和流程 JSON。

工作台只在浏览器里处理文件，请在刷新前下载草稿。多个流程可以共用[内容模块和样式](modules.md)。如果使用 AI 编程助手，可从[接入提示词](AI.md)开始。
