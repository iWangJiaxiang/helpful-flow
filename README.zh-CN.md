# HelpfulFlow

**简体中文** · [English](https://github.com/iWangJiaxiang/helpful-flow#readme)

**HelpfulFlow 把 React 应用里的页面连成一张可以搜索的流程图。** 用户可以顺着箭头找下一步，也可以搜一个熟悉的词，直接打开页面。本地助手也能查这张图，找到对应的功能，了解操作前要满足哪些条件、办完后去哪儿看结果。

**[打开交互演示](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=zh)** · [在线画流程](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh) · [开发文档](https://helpful-flow.jiaxiang.wang/zh/) · [npm](https://www.npmjs.com/package/helpful-flow) · [离线使用](https://helpful-flow.jiaxiang.wang/zh/guide/#常见问题) · [发行版](https://github.com/iWangJiaxiang/helpful-flow/releases/latest)

[![采购审批是当前步骤。小额订单可以直接采购，需要签约的订单走合同采购，两条路径都通往收货入库。点击打开演示。](https://helpful-flow.jiaxiang.wang/docs/assets/overview.png)](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=zh)

货到了，去哪儿登记？打开演示，输入「验收」，按回车就能进「收货入库」。再按 **Ctrl + K** 或 **⌘ + K** 打开流程图，就能看到「直接采购」和「合同采购」都通往这里。

## 安装

```sh
npm install helpful-flow
```

支持 React 18.2 及以上的 18.x 和 19.x，自带 TypeScript 类型。把下面的组件放进页面，打开「业务流程」，选「编辑校对」。标题会跟着变，再打开流程图就能看到「当前」标记。这个例子用 React 状态切换步骤，无需安装路由器。

```tsx
"use client";

import { useState } from "react";
import { HelpfulFlow } from "helpful-flow";
import "helpful-flow/styles.css";

const draft = { id: "draft", label: "起草稿件" };
const steps = [
  draft,
  { id: "review", label: "编辑校对" },
  { id: "publish", label: "发布文章", keywords: ["上线", "发稿"] },
];

export function ArticleHeader() {
  const [current, setCurrent] = useState(draft);

  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <h1>{current.label}</h1>
      <HelpfulFlow
        title="内容发布流程"
        nodes={steps}
        currentId={current.id}
        onSelect={setCurrent}
      />
    </header>
  );
}
```

要打开应用里的页面，给每一步填上 `href`，从当前路由得到 `currentId`，就可以去掉示例里的本地状态和 `onSelect`。项目有路由器时，用 `navigate` 调用它。用户还有草稿没保存时，可以让 `onSelect` 同步返回 `false`，等用户确认后再跳转。

### 从 GitHub Packages 安装

如果团队用 [GitHub Packages](https://github.com/iWangJiaxiang/helpful-flow/packages)，先按[官方文档](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry)开通读取权限，再把下面这行加到项目的 `.npmrc`。

```ini
@iwangjiaxiang:registry=https://npm.pkg.github.com
```

```sh
npm install @iwangjiaxiang/helpful-flow
```

组件导入改用 `@iwangjiaxiang/helpful-flow`，样式导入改用 `@iwangjiaxiang/helpful-flow/styles.css`。`/remote`、`/dsl` 和 `/agent` 也加上相同作用域，CLI 命令仍为 `helpful-flow`。两个来源任选其一。

## 选择接入方式

| 用户需要什么 | 入口 | 适合放在哪里 |
| --- | --- | --- |
| 正在填表，随时查看后续分支 | `HelpfulFlow` | 页面标题旁的「业务流程」按钮 |
| 第一次使用，边看说明边操作 | `InlineHelpfulFlow` | [新手引导或帮助页](https://helpful-flow.jiaxiang.wang/zh/) |
| 打开流程图时再下载内容 | `helpful-flow/remote` 的 `RemoteHelpfulFlow` | 首次打开时加载远程 JSON |
| 让本地智能体查一个功能的前后步骤 | `helpful-flow agent` 或 `helpful-flow/agent` | [项目里的流程索引或应用的查询工具](docs/local-agents.md) |

默认按顺序连线。要画出分支或汇合，用 `edges` 里的 `source` 和 `target` 指定起点和终点。步骤互相独立时传 `edges={[]}`。屏幕较窄时，流程图会竖排或改用列表。从旧版升级可以看[迁移对照表](CHANGELOG.md#迁移到-helpfulflow)。

长流程可以用 `<InlineHelpfulFlow {...flow} layout="wrap" targetHeight={300} maxHeight={360} />`。组件会调整节点宽度、间距和折行位置，尽量排在 300px 内，连同工具栏最多占 360px。字号和条件全文保持不变。空间不足时可点「查看完整流程」。希望自然增高时省略 `maxHeight`。试试[文件交付示例](examples/dsl/delivery.flow.json)，或查看[布局说明](docs/API.md#在固定宽度内折行)。

要表示重试，把 `source` 和 `target` 设成同一个步骤 ID。在[请求重试示例](examples/dsl/retry.flow.json)里，对应的写法是让 `from` 和 `to` 相同。即使权限过滤后只剩这一步，也能看到返回箭头。长条件会换行显示全文。

## 在工作台画一张自己的图

[打开 HelpfulFlow Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh)，从「AI 内容创作」示例开始。选中「手动编辑」或「AI 润色」，看看两条路怎么走到「发布文章」。

[![在 HelpfulFlow Studio 中编辑 AI 内容创作流程，预览分支和主题。点击打开工作台。](https://helpful-flow.jiaxiang.wang/docs/assets/editor.png)](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh)

1. 在「内容」里选一个步骤，改好名称后点「应用修改」。想把这组步骤用到另一张图里，点模块名下载 `.module.json`。
2. 在「样式」里调颜色和连线。点「保存样式」，就能把 `.appearance.json` 导入其他流程。
3. 点「获取代码」复制 React 组件。刷新前记得下载「流程 JSON」，下次导入就能接着改。

[模块与样式复用指南](https://helpful-flow.jiaxiang.wang/zh/modules/) · [示例流程](https://helpful-flow.jiaxiang.wang/zh/examples/dsl/creation.flow.json) · [示例模块](https://helpful-flow.jiaxiang.wang/zh/examples/dsl/archive.module.json) · [示例样式](https://helpful-flow.jiaxiang.wang/zh/examples/dsl/forest.appearance.json)

## 让本地助手查流程

同事问「在哪里验收？」时，知道收货页面在哪就够了。换成「PO-1024 的 12 箱货到了，帮我验收入库」，助手还得查这张单有没有通过审批、应收几箱、是否已经收过货。

[看全新 Codex 会话的入库实录](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=zh&mode=codex)。我们只发了上面那句收货请求，没告诉它该读哪个文件。它读了流程目录和采购图，第一次搜「验收入库」没找到，改用图上的 `receive` 查到了上下游。核对合同和实收箱数后，它登记了一次入库，再查台账，库存从 36 箱变成了 48 箱。

实录第 4 步可以用新版搜索重试「验收入库」。现在「验收」这个别名和步骤名里的「入库」能一起匹配到「收货入库」。也可以[自己试一单](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=zh)，或[为 Codex 创建一份空白仓库](docs/local-agents.md)。采购数据都是模拟的。

想知道助手能从图里读到什么？在工作台选「采购入库流程」，点 **AI 导航 → 查询步骤**，搜「验收」。结果里有收货页面 `/stock`，也能看到直接采购和合同采购这两条路。切回 **流程索引**，下载 `llms.txt`，把它的路径写进项目的助手说明。

从 HelpfulFlow 0.4.0 起，可以把[采购示例](examples/dsl/purchase.flow.json)保存为 `purchase.flow.json`，在项目目录里查询。

```sh
npx --no-install helpful-flow agent purchase.flow.json --query 验收
npx --no-install helpful-flow agent purchase.flow.json --id review
```

这两条命令只读取流程文件。实际开单、确认入库和检查权限，仍由采购系统负责。

## 让 AI 为现有项目补上流程导航

把下面的任务、分支和搜索词换成项目里的例子，再把这段话交给编程助手。

```text
在这个 React 项目里，画出从起草到发布文章的流程。
给每一步找到对应的页面和路由，找不到的列出来让我核对。
在标题旁加上 HelpfulFlow，在项目里引入一次 helpful-flow/styles.css。
用当前路由设置 currentId，沿用项目里的路由器打开页面。
如果作者可以直接发布，也可以送审，就画出这两条路。搜「发稿」时要能找到「发布文章」。
沿用现有的权限检查和草稿提示。
用键盘走一遍，再按浏览器的返回键，看看草稿还在不在。

```

[看完整示例](https://helpful-flow.jiaxiang.wang/zh/ai/)，从项目的路由表里找出每一步该打开的页面。

## 在帮助页常驻展示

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

内嵌图直接显示在页面里。它和弹窗共用 `currentId`、`navigate`、`onSelect`、搜索、键盘操作和[样式设置](docs/theming.md)。全局快捷键用来打开弹窗。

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

如果应用自己请求 JSON，把结果交给 `helpful-flow/dsl` 里的 `compileFlow`。也可以用 `loadFlow` 一次完成下载和编译。流程文件里的地址可以是站内路径、查询或锚点。要打开外部网站，在应用里按步骤 ID 查找目标地址。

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

弹窗打开时才创建画布。HelpfulFlow 使用项目里的 React 和 React DOM，用 Radix Dialog 显示弹窗，用 Dagre 排列步骤。默认样式用到 `light-dark()`、容器查询和动态视口单位。需要支持旧浏览器时，可以换成项目自己的主题变量，再检查窄屏布局。

## 文档

- [使用说明](docs/guide.md) · [需求说明](docs/requirements.md)
- [API 参考](docs/API.md) · [主题与自定义](docs/theming.md)
- [路由、权限与集成](docs/integration.md) · [Storybook 使用指南](docs/storybook.md)
- [设计依据和 GitHub 参考](docs/design.md) · [维护与发布](docs/release.md)
- [贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [更新记录](CHANGELOG.md)

## 开发命令

从仓库源码开发时，使用 Node.js 24 和 npm 11。想看组件在不同状态下的表现，先运行 `npm ci`，再运行 `npm run storybook`。用 `npm run demo` 可以导出工作台、流程图演示和采购入库演示三个离线 HTML。

| 命令 | 产物或用途 |
| --- | --- |
| `npm ci` | 按锁文件安装源码依赖 |
| `npm run dev` / `npm run build:studio` | 开发工作台或构建可静态托管的 studio-dist/ |
| `npm run build` | 清理上一次库产物，输出 ESM 和 .d.ts |
| `npm run check` | 编译库和示例、Biome、TypeScript 严格类型检查、DSL 示例校验、严格 publint |
| `npm run compile:example` | 从采购源文件生成 `examples/generated/purchase.ts` 和同目录的 `llms.txt` |
| `npm run demo` | 生成流程图演示、采购入库演示和 DSL 工作台，各自内嵌第三方许可 |
| `npm run demo:codex -- --locale zh` | 创建一份中文模拟仓库，打印可用 Codex 打开的目录路径 |
| `npm run storybook` | 启动带控件的开发环境 |
| `npm run build-storybook` | 生成 `storybook-static/` 静态站点 |
| `npm run build:docs` | 将 Markdown、搜索索引与三份单页演示输出至 docs-dist/ |
| `npm run release:check` | 检查包、工作台、文档站、离线演示和静态 Storybook，再预检归档 |
| `npm pack` | 生成可本地安装的 tgz，打包前自动编译 |

有哪一步总有人找不到？[告诉我们](https://github.com/iWangJiaxiang/helpful-flow/issues/new?template=feature.yml)用户卡在哪里、想去哪一页。用虚构的例子就够了。

## 许可

© 2026 Jiaxiang Wang 王嘉祥，采用 [MIT 许可](LICENSE)。外部依赖保留各自的许可。示例使用虚构业务数据。
