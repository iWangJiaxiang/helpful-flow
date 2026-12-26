# HelpfulFlow

**简体中文** · [English](https://github.com/iWangJiaxiang/helpful-flow#readme)

**让用户看懂下一步，点一下就能到。** HelpfulFlow 是一个 React 流程导航组件。它把分散在不同页面的操作放进一张可搜索的流程图，标出当前位置，让用户沿着分支找入口，也能输入熟悉的业务词直接跳转。

**[打开交互演示](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=zh)** · [在线画流程](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh) · [开发文档](https://helpful-flow.jiaxiang.wang/zh/) · [npm](https://www.npmjs.com/package/helpful-flow) · [下载离线演示](https://github.com/iWangJiaxiang/helpful-flow/releases/latest)

[![采购审批是当前步骤。小额订单可以直接采购，需要签约的订单走合同采购，两条路径都通往收货入库。点击打开演示。](https://helpful-flow.jiaxiang.wang/docs/assets/overview.png)](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=zh)

第一次采购，可以从「采购审批」看清两条路线。货已经到了，只想找验收入口？在演示的搜索框输入 **验收**，按回车即可进入 **收货入库**。再按 **Ctrl K** 或 **⌘ K**，看看「当前」移到了哪里。

## 安装

```sh
npm install helpful-flow
```

支持 React 18.2 及以上的 18.x 和 React 19，内置 TypeScript 声明。把下面的组件放到页面里，打开「业务流程」并选择「编辑校对」。标题会随之变化，再次打开流程图就能看到新的位置。这个例子不依赖路由器。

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

接入真实产品时，给步骤加上对应的 `href`，从当前路由推导 `currentId`，去掉示例里的本地状态和 `onSelect`。前端路由用 `navigate` 接管跳转。要保护未保存的草稿，可以在 `onSelect` 同步返回 `false`。权限和真实进度由业务系统决定。

### 从 GitHub Packages 安装

使用公共 npm 时，执行上面的安装命令即可。团队使用 [GitHub Packages](https://github.com/iWangJiaxiang/helpful-flow/packages) 时，请先按[官方文档](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry)完成读取授权，再将下行加入项目的 `.npmrc`。

```ini
@iwangjiaxiang:registry=https://npm.pkg.github.com
```

```sh
npm install @iwangjiaxiang/helpful-flow
```

组件导入改用 `@iwangjiaxiang/helpful-flow`，样式导入改用 `@iwangjiaxiang/helpful-flow/styles.css`。`/remote` 和 `/dsl` 也加上相同作用域，CLI 命令仍为 `helpful-flow`。两个来源任选其一。

## 选择接入方式

| 用户需要什么 | 组件 | 适合放在哪里 |
| --- | --- | --- |
| 正在填表，随时查看后续分支 | `HelpfulFlow` | 页面标题旁的「业务流程」按钮 |
| 第一次使用，边看说明边操作 | `InlineHelpfulFlow` | [新手引导或帮助页](https://helpful-flow.jiaxiang.wang/zh/) |
| 只在需要时加载外部流程配置 | `helpful-flow/remote` 的 `RemoteHelpfulFlow` | 首次打开时加载远程 JSON |

省略 `edges` 默认按顺序连接。传入 `[]` 显示并列入口，用 `source` 与 `target` 描述分支和汇合。窄屏会根据可用空间调整为纵向图或关系清单。从旧版源码升级时，查看[迁移对照表](CHANGELOG.md#迁移到-helpfulflow)。

## 在工作台画一张自己的图

[打开 HelpfulFlow Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh)，从「AI 内容创作」示例开始。选中「手动编辑」或「AI 润色」，观察两条路径如何回到「发布文章」。

[![在 HelpfulFlow Studio 中编辑 AI 内容创作流程，预览分支和主题。点击打开工作台。](https://helpful-flow.jiaxiang.wang/docs/assets/editor.png)](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh)

1. **改内容。** 在「内容」修改步骤、添加分支。下载 `.module.json`，就能把同一套编辑步骤放进另一张图。
2. **换样式。** 在「样式」调整主题、品牌色和连线。保存为 `.appearance.json`，跨项目复用时保留各自的业务入口。
3. **接进产品。** 在「获取代码」复制 React 组件。想以后继续编辑，刷新前下载完整的 `.flow.json`。

[模块与样式复用指南](https://helpful-flow.jiaxiang.wang/zh/modules/) · [示例流程](https://helpful-flow.jiaxiang.wang/zh/examples/dsl/creation.flow.json) · [示例模块](https://helpful-flow.jiaxiang.wang/zh/examples/dsl/archive.module.json) · [示例样式](https://helpful-flow.jiaxiang.wang/zh/examples/dsl/forest.appearance.json)

## 让 AI 为现有项目补上流程导航

把第一句的任务换成你产品里最难找到的操作，然后把这段话交给编程助手。

```text
梳理当前 React 项目里从起草稿件到发布文章的路径。
检查现有页面、路由、角色权限和草稿保护逻辑，列出每个步骤对应的源码文件。
无法确认的入口单独列出，不要编造路径。
在页面标题旁接入 HelpfulFlow，引入 helpful-flow/styles.css。
用真实路由确定 currentId，沿用现有路由器跳转。
给有选择的地方画出分支，把用户常说的词加入搜索别名。
验证键盘跳转、浏览器返回、权限限制和草稿恢复。
```

[完整 AI 接入指南](https://helpful-flow.jiaxiang.wang/zh/ai/)包含配置规范、权限边界和验收方法。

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

从仓库源码开发时，使用 Node.js 24 和 npm 11。想看组件在不同状态下的表现，先运行 `npm ci`，再运行 `npm run storybook`。工作台和业务演示可以通过 `npm run demo` 导出成两个离线 HTML。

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

遇到不容易讲清楚的业务流程？可以[提交使用场景](https://github.com/iWangJiaxiang/helpful-flow/issues/new?template=feature.yml)，告诉我们用户停在哪一步、希望从那里去哪里。请用虚构数据描述。

## 许可

© 2026 Jiaxiang Wang 王嘉祥，采用 [MIT 许可](LICENSE)。外部依赖保留各自的许可。示例使用虚构业务数据。
