# HelpfulFlow DSL v1 规范与接入指南

**适用版本**　helpful-flow 0.6.x（兼容 0.2 至 0.5 的源文件）　·　**推荐扩展名**　`.flow.json`　·　[JSON Schema](../schema/flow-v1.schema.json)

每个 `.flow.json` 文件描述一张流程图。把步骤、分支和文字写进文件，页面根据当前路由标出用户的位置。流程文件的 `version` 是 `1`，升级 npm 包时可以继续用它。

## 1. 从三步开始

把下面的内容保存为 `flows/publishing.flow.json`。只需要 `version`、`title`、`steps`。没有 `paths` 时按数组顺序连接。

```json
{
  "version": 1,
  "title": "内容发布流程",
  "steps": [
    { "id": "draft", "label": "起草稿件", "href": "/drafts" },
    { "id": "proof", "label": "编辑校对", "href": "/proof" },
    { "id": "publish", "label": "发布记录", "href": "/history", "keywords": ["渠道"] }
  ]
}
```

从 [线性流程](../examples/dsl/publishing.flow.json) 或 [采购分支](../examples/dsl/purchase.flow.json) 开始。两个文件在源码目录内的 `$schema` 路径可直接用于支持 JSON Schema 的编辑器。若把文件复制到应用的 `flows/`，且依赖安装在上级目录的 `node_modules/`，将该字段改成 `"../node_modules/helpful-flow/schema/flow-v1.schema.json"`，也可以省略。

| 使用场景 | 选哪条路径 | 何时编译 |
| --- | --- | --- |
| 业务配置由后台发布，按角色或租户变化 | `RemoteHelpfulFlow` 接受 URL | 默认首次打开时，支持预加载 |
| 已有数据请求层或服务端渲染 | `loadFlow` 或 `compileFlow` | 在应用拿到配置时 |
| 流程随代码发版 | `helpful-flow compile` 生成静态模块 | CI 或本地构建时 |
| 静态配置很多，按页面拆包 | 对预编译模块使用 `import()` | 构建时编译，运行时按需下载模块 |

## 2. 动态加载

### 最少代码

把文件放到站点可读取的 `/flows/publishing.flow.json`，或让接口直接返回同结构 JSON。在应用的样式入口引入 CSS。

```tsx
import { RemoteHelpfulFlow } from "helpful-flow/remote";
import "helpful-flow/styles.css";

export function EditorHeading() {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <h1>编辑校对</h1>
      <RemoteHelpfulFlow src="/flows/publishing.flow.json" currentId="proof" />
    </header>
  );
}
```

`RemoteHelpfulFlow` 用 `src` 代替 `nodes` 和 `edges`，其余按钮、主题、导航、搜索和渲染的用法与 `HelpfulFlow` 相同。加载前先显示传入的 `title` 或默认按钮文字。文件和组件都设置了同一属性时，组件传入的值优先。要切换语言，在接口或应用里翻译步骤和分支名称。

| 属性 | 用法 |
| --- | --- |
| `src: string` | 应用指定的流程文件地址。浏览器 GET，支持相对地址，遵循浏览器的 CORS 与缓存策略 |
| `preload?: boolean` | 默认 `false`。设为 `true` 在客户端挂载后请求，关闭面板也继续加载 |
| `title?: string` | 固定面板标题。省略时使用配置中的标题 |
| `onLoadError?: (error: Error) => void` | 请求或校验失败时触发，可用于诊断。组件主动取消时不触发 |
| `messages?: { loading?, error?, retry? }` | 三个可独立覆盖的字符串，默认跟随中英文词条 |

默认第一次打开时下载文件，之后再打开就复用这份数据。下载失败时，点「重新加载」再试一次。如果在下载完成前关闭按需加载的弹窗，或切换地址、卸载组件，旧请求会取消。换了 `src`，组件还会清空搜索词、高亮和临时列表设置，让用户从头看新图。

同一个地址有了新内容，可以在 `src` 后加版本参数。文件缓存在当前组件内，组件不会轮询或写入本地存储。切换账号、团队或权限时，换一个 React `key` 来重新加载，并检查服务端的缓存设置。

### 已有请求层、服务端或业务路由

```ts
import { compileFlow, loadFlow } from "helpful-flow/dsl";

export async function getWorkflow(signal: AbortSignal) {
  return loadFlow("/api/workflows/publishing", {
    signal,
    cache: "no-store",
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  });
}

export function readEnvelope(response: { workflow: unknown }) {
  return compileFlow(response.workflow);
}
```

`loadFlow(url, options?)` 返回 `Promise<CompiledFlow>`。浏览器和有 Fetch 的 Node 均可使用。服务端提供完整 URL，并由应用限定可访问来源。`options` 支持 `signal`、`cache`、`credentials` 和 `headers`。需要超时时可传 `AbortSignal.timeout(8000)`。HTTP 非成功状态抛出 `HTTP` 错误。取消、网络故障和 UTF-8 解码异常保留原生错误。

`compileFlow(input)` 同步接受 JSON 字符串或已经解码的对象，返回新的 `CompiledFlow`，不修改输入。可在请求缓存层调用一次。拿到结果后直接渲染 `<HelpfulFlow {...flow} currentId={pageId} />`。若后端用 `{ workflow: ... }` 封装，先取出内层配置。

## 3. 构建时预编译

在已安装组件包的项目中执行以下命令。`npx --no-install` 使用已安装的可执行文件。

```sh
npx --no-install helpful-flow check flows/publishing.flow.json
npx --no-install helpful-flow compile flows/publishing.flow.json -o src/generated/publishing.ts
```

```tsx
import { HelpfulFlow } from "helpful-flow";
import "helpful-flow/styles.css";
import publishing from "./generated/publishing";

export function PublishingFlow() {
  return <HelpfulFlow {...publishing} currentId="proof" theme="system" />;
}
```

在应用 `package.json` 的 `scripts` 内加入以下字段。已有 `prebuild` 时，把编译命令串入现有脚本，保留原有构建工作。

```json
{
  "flows:check": "helpful-flow check flows/publishing.flow.json flows/purchase.flow.json",
  "flows:build": "helpful-flow compile flows/publishing.flow.json -o src/generated/publishing.ts",
  "prebuild": "npm run flows:build"
}
```

上例假定同时维护两份源文件，发布流程编译进应用，采购流程由接口下发。多个静态文件可在构建脚本中逐个调用 CLI，或通过库函数批量生成。修改源文件后重新编译，页面就会用上新内容。

| 输出后缀 | 文件内容与接入方法 |
| --- | --- |
| `.ts` | 默认导出纯数据并附 `as const`，保留字面量类型，交给 TypeScript 或前端打包器 |
| `.mjs` | ESM 默认导出纯数据。CLI 同目录写入 `.d.mts` 声明。可使用 `const { default: flow } = await import("./generated/purchase.mjs")` 延迟加载 |
| `.json` | 已展开的 `title / nodes / edges` 等属性。使用支持 JSON 的打包器，或在构建时直接读取 |

把编译结果直接传给 `HelpfulFlow`。浏览器只需根据字体、容器宽度和步骤高度排版，静态页面可以省去 `/dsl` 和 `/remote`。要在工作台继续编辑，保留原来的 `.flow.json`。从网络或用户上传的文件读取时，使用源文件格式，先调用 `compileFlow` 检查。

`helpful-flow check` 可以一次检查多个文件，按 `.flow.json`、`.module.json`、`.appearance.json` 后缀识别流程、模块和样式，逐个报告文件名和错误。

`helpful-flow agent flows/publishing.flow.json --id proof` 用同一份源文件查询「编辑校对」的前后步骤，也可以导出 [本地智能体索引](local-agents.md)。导出的索引和查询结果只供读取，保留源文件用于编辑。

`helpful-flow compile` 每次编译一份完整流程。用 `-o` 或 `--out` 指定输出文件，CLI 会创建所需的目录。给输出文件用上表里的后缀，源文件的三种后缀留给工作台和 `check`。

编译成功会覆盖已有的目标文件和类型声明。写入前，CLI 会检查路径，遇到目录、悬空的软链接、指向输入文件的路径或指向同一文件的两个输出时会停止。

退出码 `0` 表示成功，`1` 表示输入、路径或读写有误，`2` 表示命令用法有误。

源码仓库本身运行 `npm run compile:example` 即可生成 `examples/generated/purchase.ts`。直接调用仓库 CLI 前先运行 `npm run build`，然后用 `node bin/helpful-flow.mjs check examples/dsl/purchase.flow.json`。维护工具也可使用 `serializeFlow(compileFlow(input), "ts" | "mjs" | "json")` 得到产物字符串。`.d.mts` 由 CLI 额外生成。

## 4. v1 语法

文件使用 UTF-8 和标准 JSON，顶层为对象。不允许注释、尾逗号、脚本、表达式和未声明字段。避免重复 JSON 属性，解析遵循 `JSON.parse`。所有普通文本字段都要求至少一个非空白字符，长度按 Unicode 码点计算。字段名、ID 和枚举值区分大小写。

| 顶层字段 | 必需 | 类型与约束 |
| --- | --- | --- |
| `version` | 是 | 数字 `1` |
| `title` | 是 | 面板标题，最多 120 字符 |
| `steps` | 与 modules 二选一 | 0 至 64 个步骤，顺序决定搜索与键盘顺序 |
| `modules` | 与 steps 二选一 | 最多 64 个模块，合计最多 64 个步骤和 128 条去重后的边。见[模块规范](modules.md) |
| `appearance` | 否 | [样式配置](theming.md)，允许有限的枚举、布尔值、六位十六进制颜色和节点圆角 |
| `$schema` | 否 | 编辑器提示地址，最多 1024 字符。运行时忽略，不发出请求 |
| `currentId` | 否 | 填一个已有的步骤 ID。页面可以从当前路由取值，覆盖这里的设置 |
| `paths` | 否 | 最多 128 个路径项。适用于平铺图或模块内部。省略时顺序相连，`[]` 表示并列。模块化文档顶层 paths 只追加显式连线 |
| `layout` | 否 | `auto`、`wrap`、`horizontal`、`vertical`、`list` |
| `targetHeight` | 否 | 折行目标高度，正整数，单位为 CSS 像素。默认取 `maxHeight`，未设上限时取 `360` |
| `maxHeight` | 否 | 折行时整个组件的高度上限，正整数，单位为 CSS 像素。默认不限 |
| `edgeStyle` | 否 | `curve`、`straight`、`step` |
| `theme` | 否 | `system`、`light`、`dark` |
| `density` | 否 | `comfortable`、`compact` |

[文件交付](../examples/dsl/delivery.flow.json)在流程顶层设置了 `"layout": "wrap"`、`"targetHeight": 300` 和 `"maxHeight": 360`。在工作台「样式 → 布局方向 → 自动折行」里可以分别设置目标和上限。超过目标时，组件可以继续使用上限内的空间。上限内仍排不下时会提示空间不足。沿用 0.5 的自然增高行为时，把 `maxHeight` 改名为 `targetHeight`。见[布局说明](API.md#在固定宽度内折行)。

### 步骤

| 字段 | 约束 |
| --- | --- |
| `id` | 必填，1 至 64 字符。首字符可为英文字母、数字、下划线或 U+3400 至 U+9FFF 汉字区字符，后续还可用 `.`、`:` 和 `-`。隐藏项也需唯一 |
| `label` | 必填，显示名称，最多 80 字符 |
| `href` | 可选，最多 1024 字符。支持 `/path`、`?query`、`#fragment`。拒绝 `//` 开头、反斜杠、空白、控制字符及外部协议。省略时可以在应用里处理 `onSelect` |
| `description`、`keywords` | 可选，最多 300 字符说明和 16 个别名，每个别名最多 64 字符 |
| `disabled`、`disabledReason` | 可选，布尔值和最多 200 字符的禁用提示 |
| `hidden` | 可选，布尔值。设为 `true` 时隐藏这个步骤和它的连线 |
| `symbol` | 可选，file、sparkles、pen、wand、send、check、box、cart、users、upload 或 search |
| `tone` | 可选，blue、violet、green、rose、amber 或 accent。仅影响装饰色 |
| `status` | 可选，`done` 或 `warning`。仅提示状态，不触发执行 |

### 路径

```text
路径项 = "步骤ID -> 步骤ID [ -> 步骤ID ... ]"  或  单条连线对象
连线对象 = { "from": 步骤ID, "to": 步骤ID, "label"?: 文字, "dashed"?: 布尔值 }
```

路径字符串最长 4096 字符，至少两个 ID。分隔符是 ASCII `->`，会忽略 ID 两侧空白。下列两条路径的公共段只生成一次，最终得到 5 条边。

```json
{
  "version": 1,
  "title": "采购入库流程",
  "currentId": "审批",
  "steps": [
    { "id": "申请", "label": "创建申请", "href": "/requests/new" },
    { "id": "审批", "label": "采购审批", "href": "/reviews" },
    { "id": "直接", "label": "直接采购", "href": "/orders/new" },
    { "id": "合同", "label": "合同采购", "href": "/contracts/new" },
    { "id": "入库", "label": "收货入库", "href": "/stock" }
  ],
  "paths": [
    "申请 -> 审批 -> 直接 -> 入库",
    "申请 -> 审批 -> 合同 -> 入库"
  ]
}
```

需要在图上显示办理条件时，用单条连线对象替换对应路径段。`label` 最多 64 个字符，较长的条件会在图上换行显示。`dashed` 控制虚线。条件文字仅供阅读。将上例的 `paths` 换成以下数组即可。

```json
[
  "申请 -> 审批",
  { "from": "审批", "to": "直接", "label": "小额" },
  { "from": "审批", "to": "合同", "label": "大额", "dashed": true },
  "直接 -> 入库",
  "合同 -> 入库"
]
```

编译器按声明顺序展开路径。起点和终点都必须存在。相同起点和终点的连线会合并，标签和虚线设置必须一致，省略 `dashed` 等同于 `false`。去重后最多 128 条有向边。隐藏 `A -> B -> C` 的 B 会移除经过它的两条线，不会产生 `A -> C`。

### 自环与重试

从 HelpfulFlow 0.4.0 起，`from` 和 `to` 可以指向同一个步骤。下面的箭头表示在结果不确定时回到「发送请求」。实际重试由应用处理。

```json
{
  "version": 1,
  "title": "请求重试",
  "steps": [{ "id": "execution", "label": "发送请求" }],
  "paths": [
    { "from": "execution", "to": "execution", "label": "结果不确定时重试原请求" }
  ]
}
```

不需要条件文字时，可写成 `"execution -> execution"`。模块内部也可以用本地 ID 声明自环。试试[带成功分支的示例](../examples/dsl/retry.flow.json)，把「查看回执」设为 `hidden: true`。图中只剩「发送请求」和它的自环。隐藏「发送请求」时，自环也会消失。

## 5. 校验、主题与权限

`FlowDslError` 含 `code`、`path` 和 `message`。数组下标从 0 开始。例如 `[REFERENCE] $.paths[3] · Unknown step "missing".` 表示第四条路径引用了不存在的步骤。

| code | 含义 |
| --- | --- |
| `JSON` / `VERSION` | JSON 无法解析、响应体缺失，或 DSL 版本不支持 |
| `FIELD` / `ID` | 未知或缺失字段、错误类型、空白文本、无效枚举、非法或重复步骤 ID |
| `REFERENCE` / `PATH` | 引用不存在、路径缺少箭头、自连、重复边定义冲突 |
| `LINK` / `LIMIT` | 路由不符合规则，或大小超过上限 |
| `HTTP` | HTTP 状态非成功，详情含状态码 |

文本输入与远程响应上限为 256 KiB。已解码的对象按各字段和数组限制验证，调用方应在解码前限制请求体体积。JSON Schema 负责结构提示。ID 唯一性、引用有效性、边展开、冲突和总体积由编译器检查。配置调整后建议在 CI 运行 `helpful-flow check`。

流程文件只写数据，图标组件、回调、CSS 和外部链接放在应用代码里。站内地址也可能跳转到别的网站。读入用户或 AI 生成的流程时，可以像下面这样，按步骤 ID 从自己的路由表里查找允许打开的页面。

```tsx
import { HelpfulFlow } from "helpful-flow";
import type { CompiledFlow } from "helpful-flow/dsl";

export function AuthorizedFlow({ flow, allowed }: {
  flow: CompiledFlow;
  allowed: ReadonlyMap<string, { label: string; href: string }>;
}) {
  const nodes = flow.nodes.flatMap((node) => {
    const destination = allowed.get(node.id);
    if (!destination) return [];
    return [{ ...node, label: destination.label, href: destination.href }];
  });
  return <HelpfulFlow {...flow} nodes={nodes} tokens={{ "node-radius": "8px" }} />;
}
```

保留编译后的 `edges`。移除步骤后，组件会连同指向它的线一起移除。服务端按权限过滤返回的数据，并在每次请求时检查访问权限。更多示例见[接入现有应用](integration.md)和[主题指南](theming.md)。
