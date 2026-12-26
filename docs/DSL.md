# HelpfulFlow DSL v1 规范与接入指南

**适用版本**　helpful-flow 0.3.x（兼容 0.2 的源文件）　·　**推荐扩展名**　`.flow.json`　·　[JSON Schema](../schema/flow-v1.schema.json)

一份文件描述一张功能导航图。业务方维护步骤、文字和分支，开发者选择加载方式，页面负责当前状态、权限、路由和品牌。DSL 版本 `1` 与 npm 包版本分别演进。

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

`RemoteHelpfulFlow` 使用原组件的触发、主题、导航、搜索和渲染接口。`src` 代替 `nodes` 与 `edges`。加载前显示配置的 `title` 或默认按钮词条，加载完成后优先使用宿主传入的属性。多语言业务文案由接口或宿主提供。

| 属性 | 语义 |
| --- | --- |
| `src: string` | 由应用指定的可信配置 URL。浏览器 GET，支持相对地址，遵循浏览器的 CORS 与缓存策略 |
| `preload?: boolean` | 默认 `false`。设为 `true` 在客户端挂载后请求，关闭面板也继续加载 |
| `title?: string` | 固定面板标题。省略时使用配置中的标题 |
| `onLoadError?: (error: Error) => void` | 请求或校验失败时触发，可用于诊断。组件主动取消时不触发 |
| `messages?: { loading?, error?, retry? }` | 三个可独立覆盖的字符串，默认跟随中英文词条 |

首次打开时显示加载状态。关闭尚未完成的按需请求、切换地址或卸载都会中止旧请求。已取消的响应不会写入新图。切换 src 会重新初始化搜索、键盘高亮和临时列表视图，避免旧关键词遮住新流程。成功结果在当前组件实例内复用。失败后显示通用提示和重试按钮，避免把服务端细节展示给业务用户。关闭后再打开仍可重试。

同地址重新发布配置时可在 `src` 加版本查询参数。用户、租户或授权范围发生变化时，用新的 React `key` 重建实例，服务端同时设置合适的缓存策略。组件不轮询，不持久化到本地存储，不提供跨实例的授权缓存。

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

上例假定同时维护两份源文件，发布流程编译进应用，采购流程由接口下发。多个静态文件可在构建脚本中逐个调用 CLI，或通过库函数批量生成。修改源文件后重新运行编译命令，避免使用陈旧的产物。

| 输出后缀 | 文件内容与接入方法 |
| --- | --- |
| `.ts` | 默认导出纯数据并附 `as const`，保留字面量类型，交给 TypeScript 或前端打包器 |
| `.mjs` | ESM 默认导出纯数据。CLI 同目录写入 `.d.mts` 声明。可使用 `const { default: flow } = await import("./generated/purchase.mjs")` 延迟加载 |
| `.json` | 已展开的 `title / nodes / edges` 等属性。使用支持 JSON 的打包器，或在受信任的构建产物中直接读取 |

输出只包含渲染数据，静态页面无需导入 `/dsl` 或 `/remote`，也无需运行 DSL 解析器。布局仍在浏览器根据真实字体、容器和节点高度计算。编译后的 JSON 与源文件格式不同，请直接将产物传给 `HelpfulFlow`。面向网络或用户上传的数据请使用源格式并执行校验。

**命令行约定**　`helpful-flow check` 接受一个或多个文件，逐个报告文件名和错误。`helpful-flow compile` 每次处理一个输入，`-o` 与 `--out` 等价，自动建立目标目录。校验通过后才写入产物。CLI 会在首次写入前核对模块和类型声明路径。若已有文件指向同一输入或两个输出指向同一文件，将拒绝生成。已有目录和悬空的输出软链接也会被拒绝。目标文件和关联声明若已存在会被覆盖。目标不能是同一输入，且不能用 `.flow.json`、`.module.json` 或 `.appearance.json` 后缀。check 能按这三种后缀分别验证完整图、独立模块和独立样式，compile 接受完整图。退出码 0 表示成功，1 表示输入、路径或读写有误，2 表示用法错误。

源码仓库本身运行 `npm run compile:example` 即可生成 `examples/generated/purchase.ts`。直接调用仓库 CLI 前先运行 `npm run build`，然后用 `node bin/helpful-flow.mjs check examples/dsl/purchase.flow.json`。维护工具也可使用 `serializeFlow(compileFlow(input), "ts" | "mjs" | "json")` 得到产物字符串。`.d.mts` 由 CLI 额外生成。

## 4. v1 语法

文件使用 UTF-8 和标准 JSON，顶层为对象。不允许注释、尾逗号、脚本、表达式和未声明字段。避免重复 JSON 属性，解析遵循 `JSON.parse`。所有普通文本字段都要求至少一个非空白字符，长度按 Unicode 码点计算。字段名、ID 和枚举值区分大小写。

| 顶层字段 | 必需 | 类型与约束 |
| --- | --- | --- |
| `version` | 是 | 数字 `1`，其他版本明确拒绝 |
| `title` | 是 | 面板标题，最多 120 字符 |
| `steps` | 与 modules 二选一 | 0 至 64 个步骤，顺序决定搜索与键盘顺序 |
| `modules` | 与 steps 二选一 | 最多 64 个模块，合计最多 64 个步骤和 128 条去重后的边。见[模块规范](modules.md) |
| `appearance` | 否 | [样式配置](theming.md)，允许有限的枚举、布尔值、六位十六进制颜色和节点圆角 |
| `$schema` | 否 | 编辑器提示地址，最多 1024 字符。运行时忽略，不发出请求 |
| `currentId` | 否 | 引用一个已声明的步骤。真实当前页建议由宿主覆盖 |
| `paths` | 否 | 最多 128 个路径项。适用于平铺图或模块内部。省略时顺序相连，`[]` 表示并列。模块化文档顶层 paths 只追加显式连线 |
| `layout` | 否 | `auto`、`horizontal`、`vertical`、`list` |
| `edgeStyle` | 否 | `curve`、`straight`、`step` |
| `theme` | 否 | `system`、`light`、`dark` |
| `density` | 否 | `comfortable`、`compact` |

### 步骤

| 字段 | 约束 |
| --- | --- |
| `id` | 必填，1 至 64 字符。首字符可为英文字母、数字、下划线或 U+3400 至 U+9FFF 汉字区字符，后续还可用 `.`、`:` 和 `-`。隐藏项也需唯一 |
| `label` | 必填，显示名称，最多 80 字符 |
| `href` | 可选，最多 1024 字符。支持 `/path`、`?query`、`#fragment`。拒绝 `//` 开头、反斜杠、空白、控制字符及外部协议。省略则调用宿主的 `onSelect` |
| `description`、`keywords` | 可选，最多 300 字符说明和 16 个别名，每个别名最多 64 字符 |
| `disabled`、`disabledReason` | 可选，布尔值和最多 200 字符的禁用提示 |
| `hidden` | 可选，布尔值。显示时移除该步骤及其直接连线 |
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

需要在图上显示办理条件时，用单条连线对象替换对应路径段。`label` 最多 64 字符，建议不超过 10 字符。`dashed` 控制虚线。条件文字仅供阅读。将上例的 `paths` 换成以下数组即可。

```json
[
  "申请 -> 审批",
  { "from": "审批", "to": "直接", "label": "小额" },
  { "from": "审批", "to": "合同", "label": "大额", "dashed": true },
  "直接 -> 入库",
  "合同 -> 入库"
]
```

编译时按声明顺序展开，去重后最多 128 条有向边。相同方向的重复边必须具有一致的标签和虚线属性，省略虚线等同于 `false`。拒绝自连和缺失端点。不同节点可以构成回路。较复杂的返工流程建议拆图。隐藏规则在建边后执行，例如隐藏 `A -> B -> C` 的 B 不会产生 `A -> C`。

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

高信任的本地代码控制图标、回调、样式变量、权限和外部导航。远程内容不会被当作 JavaScript、HTML 或 CSS 执行。站内地址也可能指向敏感页面或重定向端点。对低信任来源，使用本地白名单覆盖入口并过滤未授权 ID。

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

保留编译后的显式 `edges`，组件会移除不再存在的端点。用户无权查看的敏感信息应在服务端移除。服务端仍需逐项校验授权。更多示例见[集成指南](integration.md)与[主题指南](theming.md)。
