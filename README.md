# HelpfulFlow

在 React 应用里用一张可操作的小图回答三个问题。**我在哪里？下一步能做什么？从哪儿进去？** 新用户看说明和分支，熟练用户搜索别名、按回车直达。标题旁的按钮适合表单和工作区，内嵌图适合新手引导和帮助页。

**0.3.0 · React 18.2 / 19 · TypeScript · ESM · MIT**

[文档](https://helpful-flow.jiaxiang.wang/) · [在线工作台](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html) · [业务演示](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html) · [AI 接入指南](https://helpful-flow.jiaxiang.wang/ai/) · [API](https://helpful-flow.jiaxiang.wang/api/) · [English](https://helpful-flow.jiaxiang.wang/en/)

![AI 内容创作工作台。生成初稿后可手动编辑或由 AI 润色，两条路线都能到达发布文章](https://helpful-flow.jiaxiang.wang/docs/assets/editor.png)

## 选择接入方式

| 想让用户做什么 | 使用哪个入口 | 从哪里引入 |
| --- | --- | --- |
| 从标题旁打开流程图，搜索并跳转 | `HelpfulFlow` | `helpful-flow` |
| 在帮助页或新手引导中随时对照步骤 | `InlineHelpfulFlow` | `helpful-flow` |
| 第一次打开时才请求后台配置 | `RemoteHelpfulFlow` | `helpful-flow/remote` |

三个入口共用节点、关系、主题和键盘操作。只需在应用入口引入一次 `helpful-flow/styles.css`。从旧版源码升级时，请先看[迁移对照表](CHANGELOG.md#迁移到-helpfulflow)。

## 在 HelpfulFlow Studio 试走一遍

在源码目录使用 Node.js 24 和 npm 11。

```sh
npm ci
npm run dev
```

打开终端显示的地址。选择「生成初稿」旁的「手动编辑」或「AI 润色」，观察当前位置和后续路径。在「弹窗预览」里搜索「改写」并按回车。想自己画一张图，点左上角的流程名，选择「新建流程」。在「内容」添加步骤、连接分支和保存模块。同名模块可以换一个 ID 导入，也可以在新草稿中更新并检查已有连线。「样式」可独立下载品牌设置。「获取代码」可复制 React 组件、下载可编辑 JSON 或导出预编译数据。文件留在浏览器内，刷新前请保存。

- `npm run demo` 生成两个离线 HTML。工作台在 `preview/HelpfulFlow-Studio.html`，带草稿、路由和中英文切换的宿主应用在 `preview/HelpfulFlow.html`。完整下载版已包含这两个文件。
- `npm run storybook` 提供 19 个交互场景和无障碍工具。运行 `npm run build:docs` 后可用 `npm run preview:docs` 浏览完整文档站。

## 安装

安装命令为 `npm install helpful-flow`。如需验证本地构建，在源码目录执行 `npm pack`，然后从目标应用安装本地包，按归档位置调整路径。

```sh
npm install ../helpful-flow/helpful-flow-0.3.0.tgz
```

### 标题旁的入口

```tsx
import { HelpfulFlow, type FlowNode } from "helpful-flow";
import "helpful-flow/styles.css";

const steps: FlowNode[] = [
  { id: "draft", label: "起草稿件", href: "/drafts", description: "编辑正文与配图" },
  { id: "review", label: "编辑校对", href: "/review", description: "核实信息来源" },
  { id: "history", label: "发布记录", href: "/history", keywords: ["渠道", "结果"] },
];

export function ReviewHeading() {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <h1>编辑校对</h1>
      <HelpfulFlow title="内容发布流程" nodes={steps} currentId="review" />
    </header>
  );
}
```

省略 `edges` 时按输入顺序连接，传空数组显示并列入口。分支和汇合使用 `source` 与 `target` 显式描述。相对链接和 HTTP(S) 由浏览器打开。使用前端路由时传入 `navigate`，也可通过 `onSelect` 处理无链接节点或阻止本次跳转。

![采购审批弹层，保留宿主页面和输入草稿](https://helpful-flow.jiaxiang.wang/docs/assets/overview.png)

### 在帮助页常驻展示

```tsx
import { InlineHelpfulFlow, type FlowAppearance, type FlowNode } from "helpful-flow";
import "helpful-flow/styles.css";

const brand = {
  skin: "soft",
  accent: "#ed602c",
  theme: "system",
  edgeStyle: "curve",
} satisfies FlowAppearance;

export function Help({ nodes }: { nodes: FlowNode[] }) {
  return <InlineHelpfulFlow title="上手指引" nodes={nodes} currentId="draft" appearance={brand} />;
}
```

两个组件都支持 `currentId`、`navigate`、`onSelect`、搜索、键盘和自定义节点。内嵌图不打开对话框，也不注册全局快捷键。按场景选择[主题预设和局部覆盖](docs/theming.md)。

## 用一份 DSL 接入多个应用

[DSL v1 规范](docs/DSL.md) · [JSON Schema](schema/flow-v1.schema.json) · [采购分支示例](examples/dsl/purchase.flow.json)

将下面的内容保存为 `flows/publishing.flow.json`。省略 `paths` 会自动按顺序连接。分支可写成 `"draft -> review -> publish"` 这样的路径，或者带说明的单条连线。

```json
{
  "version": 1,
  "title": "内容发布流程",
  "steps": [
    { "id": "draft", "label": "起草稿件", "href": "/drafts" },
    { "id": "review", "label": "编辑校对", "href": "/review" },
    { "id": "publish", "label": "发布记录", "href": "/history" }
  ]
}
```

**动态加载**　把文件放到应用可访问的 `/flows/` 路径。组件默认首次打开时加载，支持预加载、取消、重试和当前实例内复用。

```tsx
import { RemoteHelpfulFlow } from "helpful-flow/remote";
import "helpful-flow/styles.css";

export function ReviewFlow() {
  return <RemoteHelpfulFlow src="/flows/publishing.flow.json" currentId="review" />;
}
```

**静态预编译**　在已安装本包的项目中运行以下命令，之后直接使用生成的数据。也可以输出 `.mjs` 或 `.json`。

```sh
npx --no-install helpful-flow check flows/publishing.flow.json
npx --no-install helpful-flow compile flows/publishing.flow.json -o src/generated/publishing.ts
```

```tsx
import { HelpfulFlow } from "helpful-flow";
import "helpful-flow/styles.css";
import publishing from "./generated/publishing";

export function ReviewFlow() {
  return <HelpfulFlow {...publishing} currentId="review" />;
}
```

已有数据请求层可从 `helpful-flow/dsl` 导入 `compileFlow` 或 `loadFlow`。DSL 只接受本地路径、查询或片段，外部跳转与权限策略由宿主定义。直接传入节点的原有 API 保持兼容。

### 组合流程模块

[完整示例](examples/dsl/creation.flow.json)把「创作」与「编辑」拆开。每个模块只描述自己的步骤和内部路径，应用用 `模块ID:步骤ID` 连接它们。跨模块不会自动连线。下例可以直接交给 `compileFlow`。

```json
{
  "version": 1,
  "title": "文章发布",
  "modules": [
    { "id": "write", "steps": [{ "id": "draft", "label": "生成初稿", "symbol": "sparkles" }] },
    { "id": "edit", "steps": [{ "id": "manual", "label": "手动编辑", "symbol": "pen" }] }
  ],
  "paths": ["write:draft -> edit:manual"],
  "appearance": { "skin": "minimal", "accent": "#14986e" }
}
```

[复用模块、样式与工作台导出](docs/modules.md) · [独立模块](examples/dsl/archive.module.json) · [独立样式](examples/dsl/forest.appearance.json)

## 如何选择扩展方式

| 要实现的效果 | 推荐入口 |
| --- | --- |
| 所有项目共享一套品牌 | `theme`、`tokens` 和 CSS 变量 |
| 调整某个部位或选中状态 | `classNames`、`styles`、`data-helpful-flow` 和状态属性 |
| 改写按钮、节点或底栏内容 | `trigger`、`renderNode`、`renderFooter` |
| 对接现有路由、权限、快捷键 | `navigate`、`hidden`、`disabled`、受控 `open` |
| 搜索业务别名或其他语言 | `keywords`、`filter`、`locale` 和 `labels` |

弹层只在打开时创建画布。React 和 React DOM 由宿主提供，运行时使用 Radix Dialog 与 Dagre。没有路由器、样式框架、后端、AI 服务或图标包的接入要求。默认样式面向支持 `light-dark()`、容器查询和动态视口单位的现代浏览器。旧浏览器请配套使用自己的主题变量并验证布局。

## 文档

- [使用说明书](docs/guide.md) · [需求说明书](docs/requirements.md)
- [API 参考](docs/API.md) · [主题与自定义](docs/theming.md)
- [路由、权限与集成](docs/integration.md) · [Storybook 使用指南](docs/storybook.md)
- [设计依据和 GitHub 参考](docs/design.md) · [维护与发布](docs/release.md)
- [贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [更新记录](CHANGELOG.md)

## 开发命令

| 命令 | 产物或用途 |
| --- | --- |
| `npm ci` | 按锁文件安装源码依赖 |
| `npm run dev` / `npm run build:studio` | 开发工作台或构建可静态托管的 studio-dist/ |
| `npm run build` | 清理上一次库产物，输出 ESM 和 .d.ts |
| `npm run check` | 编译库和示例、Biome、TypeScript 严格类型检查、DSL 示例校验、严格 publint |
| `npm run compile:example` | 从采购源文件生成 `examples/generated/purchase.ts` |
| `npm run demo` | 生成独立的业务演示与 DSL 工作台，各自内嵌第三方许可 |
| `npm run storybook` | 启动带控件的开发环境 |
| `npm run build-storybook` | 生成 `storybook-static/` 静态站点 |
| `npm run build:docs` | 将 Markdown、搜索索引与两份单页演示输出至 docs-dist/ |
| `npm run release:check` | 检查包、工作台、文档站、离线演示和静态 Storybook，再预检归档 |
| `npm pack` | 生成可本地安装的 tgz，打包前自动编译 |

## 许可

© 2026 Jiaxiang Wang 王嘉祥，采用 [MIT 许可](LICENSE)。外部依赖保留各自的许可。示例使用虚构业务数据。
