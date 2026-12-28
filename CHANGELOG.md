# 更新记录

## 0.6.2

Wrapped branches keep their lane order around both left and right turns. Arrows that meet the same step across a turn now land on separate points.

修复分支向左折行时连线交叉的问题。多条线跨行汇入同一步骤时，箭头分开显示。

## 0.6.1

Fixed a React update loop that could leave a wrapped workflow blank when a row had a fractional pixel height.

修复了折行布局在高度带小数像素时可能反复更新、导致流程图无法显示的问题。

## 0.6.0

Use `layout="wrap" targetHeight={300} maxHeight={360}` to aim for 300px with a 360px limit including controls. **Upgrading from 0.5**  Rename the old `maxHeight` to `targetHeight` to keep flexible height. See the [React example](https://helpful-flow.jiaxiang.wang/en/api/#fit-a-long-map-into-a-fixed-width).

- `targetHeight` 表示折行目标，`maxHeight` 现在是整个组件的硬上限。原来使用 0.5 且希望自然增高时，请将 `maxHeight` 改名为 `targetHeight`。
- 根据实际文字调整节点宽度、间距和分行位置，保留字号与条件全文。限高内排不下时会提示空间不足，内嵌图可点「查看完整流程」。
- React、DSL v1、Schema、命令行和工作台均支持这两个设置。可在工作台打开[文件交付](https://helpful-flow.jiaxiang.wang/zh/examples/dsl/delivery.flow.json)试用。

## 0.5.0

Set `layout="wrap"` on a long map to follow arrows across rows. The default height target is 360 CSS pixels. See the [React example](https://helpful-flow.jiaxiang.wang/en/api/#fit-a-long-map-into-a-fixed-width) or open [File delivery](https://helpful-flow.jiaxiang.wang/en/examples/dsl/delivery.flow.json) in Studio.

- 内嵌图和弹窗新增 `layout="wrap"`。容器宽度变化时重新折行，保留分支、汇合、回环、自环和条件全文。原有布局行为不变。
- `maxHeight` 默认 360 像素，折行时按目标高度调整分行和间距。空间不足时保留字号，让图自然增高。
- DSL v1、Schema、命令行和工作台支持这两个字段。可在工作台选择[文件交付](https://helpful-flow.jiaxiang.wang/zh/examples/dsl/delivery.flow.json)查看效果。

## 0.4.0

DSL v1 now supports self-loops. Both inline and dialog maps show the return arrow even if permissions leave just one step. Long conditions wrap in full. Try [Retry a request](https://helpful-flow.jiaxiang.wang/en/examples/dsl/retry.flow.json) in Studio. This release also includes local agent queries and joined search terms.

- DSL v1 允许 `from` 和 `to` 相同，也支持 `"execution -> execution"`。在工作台打开[请求重试](https://helpful-flow.jiaxiang.wang/zh/examples/dsl/retry.flow.json)，或在「下一步」选择「回到本步骤」。
- 内嵌图和弹窗会画出返回箭头，权限过滤后只剩一个可见步骤时也能看到自环。连线条件超过 10 个字符时自动换行，列表和读屏说明保留全文。
- 在工作台打开「AI 导航」，可以按名称或别名查询步骤，也可以下载 `llms.txt` 供本地助手查阅。命令行新增 `helpful-flow agent`。应用可以通过 `helpful-flow/agent` 告诉助手每一步有哪些工具可用。
- [采购入库演示](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=zh)可以自己试一单，也可以[看 Codex 实录](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=zh&mode=codex)。新会话从一句话找到流程，提交一次入库，再核对回执和库存。用 `npm run demo:codex -- --locale zh --no-instructions` 可以生成同样不含 `AGENTS.md` 的[模拟仓库](docs/local-agents.md)。
- 流程图、工作台、命令行和本地助手共用的搜索支持连写。输入「验收入库」可以同时匹配「验收」这个别名和「收货入库」里的「入库」。

## 0.3.2

The [npm package](https://www.npmjs.com/package/helpful-flow) and [GitHub Packages](https://github.com/iWangJiaxiang/helpful-flow/pkgs/npm/helpful-flow) now open in English. Choose [简体中文](https://github.com/iWangJiaxiang/helpful-flow/blob/master/README.zh-CN.md) below the title, or open `GUIDE.zh-CN.md` in either package to read offline.

打开 npm 或 GitHub Packages 时，首先看到的是英文 README。点标题下方的[简体中文](https://github.com/iWangJiaxiang/helpful-flow/blob/master/README.zh-CN.md)就能读中文版。离线阅读时，打开包里的 `GUIDE.zh-CN.md` 即可。这个版本沿用原来的组件、CLI 和流程格式。

## 0.3.1

Try the [interactive demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html?lang=en). Type `stock` and press Enter to jump straight to **Receive goods**.

- The [English README](https://github.com/iWangJiaxiang/helpful-flow#readme) and [中文指南](https://helpful-flow.jiaxiang.wang/overview/) include a working React example and a prompt for mapping an existing app with a coding assistant.
- Install `helpful-flow` from npm or `@iwangjiaxiang/helpful-flow` from GitHub Packages. The CLI now generates type imports for the installed package name. The React API and workflow JSON format are unchanged.
- Download Studio and the purchasing demo from the [release](https://github.com/iWangJiaxiang/helpful-flow/releases/tag/v0.3.1) to try them offline. The documentation archive contains the complete static site.

更新了 npm 简介、关键词和中英文 README。现在可以从 GitHub Packages 安装 `@iwangjiaxiang/helpful-flow`。CLI 会按安装时的包名生成类型导入，原有组件和流程文件可以继续用。

## 0.3.0

- 增加从 Markdown 生成的静态文档站，包含站内搜索、可操作的流程示例和两份独立 HTML 演示。npm 通过 GitHub Actions 发布。
- 新增常驻的 InlineHelpfulFlow，复用弹层的搜索、键盘、导航和测量。SSR 可先输出关系清单。
- DSL v1 增加模块、跨模块路径、图标与色调。现有 steps、paths 和直接传入节点的用法保持可用。
- 新增 FlowAppearance、三套皮肤、独立的基础样式和皮肤入口。工作台支持从空白图新建流程、增删步骤和分支、试走、复用模块与样式、导出 React 代码和 TS。
- 加入严格 publint、干净构建、Vite 工作台、19 个 Storybook 场景和双 React 版本的归档消费检查。
- 在宿主表单中搜索时，即使没有可用结果，回车也不会提交外层表单。通过快捷键或悬停打开时，关闭后优先回到原控件。切换远程来源时清空旧搜索与列表状态。
- 支持同名模块另存与更新，更新前检查原图引用。模块导出包含顶层声明的模块内连线。修正长标题导致工作台横向溢出的问题，增强深色和极端品牌色下文字与焦点的对比度。
- 修复 exactOptionalPropertyTypes 下导出组件的 currentId 类型。CLI 写入前核对输入与两个输出的文件身份，避免文件链接指回源配置。归档消费检查同时验证严格类型和服务端渲染结果。

### 迁移到 HelpfulFlow

0.3.0 是首次以 HelpfulFlow 命名的版本。导入名、命令和 CSS 前缀有变化。旧版 DSL v1 的 `steps`、`paths`、节点 ID、链接和回调语义保持兼容。只修改包路径和标识符，业务数据里的同名词不要全局替换。

| 旧版或开发预览版 | 0.3.0 |
| --- | --- |
| `flowmap-palette` | `helpful-flow`，样式和 `/dsl`、`/remote`、`/schema.json` 等子路径不变 |
| `FlowMapPalette`、`FlowMapPaletteProps` | `HelpfulFlow`、`HelpfulFlowProps` |
| `FlowMap`、`FlowMapProps` | `InlineHelpfulFlow`、`InlineHelpfulFlowProps` |
| `RemoteFlowMapPalette`、`RemoteFlowMapPaletteProps` | `RemoteHelpfulFlow`、`RemoteHelpfulFlowProps`，从 `helpful-flow/remote` 导入 |
| `flowmap check`、`flowmap compile` | `helpful-flow check`、`helpful-flow compile`，参数不变 |
| `data-fmp`、`.fmp`、`.fmp-*`、`--fmp-*` | `data-helpful-flow`、`.helpful-flow`、`.helpful-flow-*`、`--helpful-flow-*` |

先安装新包并更新导入和构建脚本。已有 JSX 较多时，可以先用 `import { HelpfulFlow as FlowMapPalette } from "helpful-flow"` 过渡。原有 `tokens`、`classNames` 和 `styles` 的键不变。请重新导出工作台示例、重新编译静态模块和声明，最后移除旧依赖。采用新增 DSL 字段前，先升级编译器及所有读取端。详见[复用指南](docs/modules.md)。

## 0.2.0

- 新增 DSL v1 和 JSON Schema，支持线性、并列、分支和汇合，提供结构与引用错误定位。
- 新增 `flowmap-palette/dsl`、`flowmap-palette/remote` 和 `flowmap check / compile` 命令。支持按需加载、预加载和构建期 TS、ESM、JSON 三种输出。
- 新增可离线使用的 DSL 工作台，支持导入、即时校验、预览和导出。Storybook 增至 17 个场景。
- 原有 `FlowMapPalette` 属性兼容 0.1.0，无需迁移。没有增加运行时依赖。

## 0.1.0

首个独立源码交付版本。是否已在注册表发布，以维护者实际发布记录为准。

- 新增 `FlowMapPalette`，支持标题旁点击、延时悬停、可选全局快捷键和受控入口。
- 支持可搜索图、清单、线性步骤、分支与汇合，保留原生链接、键盘路径和禁用说明。
- 提供明暗及系统主题、实例变量、部位样式、自定义节点与底栏。
- 提供中英文词条、Storybook 示例、单文件离线演示和 TypeScript 声明。
