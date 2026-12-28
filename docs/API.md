# HelpfulFlow API 参考 · 0.6

```tsx
import { InlineHelpfulFlow, HelpfulFlow, enUS, zhCN, matchesNode, prepareFlow } from "helpful-flow";
import type { HelpfulFlowProps, FlowEdge, FlowNode, FlowTokens } from "helpful-flow";
import "helpful-flow/styles.css";
```

从 `helpful-flow` 按名称导入组件。TypeScript 会从节点推断 `HelpfulFlow<Data>` 的 `Data` 类型，默认是 `unknown`。组件使用项目里安装的 React 和 React DOM。

## 选择容器

想让用户点按钮看图，用 `HelpfulFlow<Data>`。它通过 Radix Dialog 打开弹窗。想把图放在正文里，用 `InlineHelpfulFlow<Data>`，它会渲染一个有名称的 `section`。两者共用数据、搜索、键盘操作、样式和跳转逻辑。

`InlineHelpfulFlowProps<Data>` 多了一个 `showHeader?: boolean`，默认显示标题、计数和视图切换按钮。设为 `false` 后，读屏器仍能读出区域名称。如果只想显示图，再加上 `searchable={false}` 和 `renderFooter={() => null}`。

内嵌图保留页面焦点，点击画布空白处时仍留在页面上。服务端先输出列表，浏览器测量宽度后决定是否换成图。弹窗专用的 `trigger`、`open`、`defaultOpen`、`onOpenChange`、`openOnHover`、`hoverDelay`、`hotkey`、`container` 和 `closeOnSelect` 适用于 `HelpfulFlow`。

## 数据与动作

| 属性 | 类型与默认值 | 用法 |
| --- | --- | --- |
| `title` | `string`，必填 | 可见标题与对话框的无障碍名称 |
| `nodes` | `readonly FlowNode<Data>[]`，必填 | 顺序决定键盘遍历与搜索结果顺序。用新数组更新数据 |
| `edges` | `readonly FlowEdge[]`，省略时顺序连接 | `[]` 表示独立入口，显式关系允许分支、汇合和自环 |
| `currentId` | `string \| undefined`，可显式清除配置中的默认值 | 标记所在步骤。打开时优先高亮此项，缺失或禁用时选择第一个可用节点 |
| `onSelect` | `(node) => void` 或 `(node) => boolean` | 打开步骤前调用，返回 `false` 阻止默认跳转与关闭 |
| `navigate` | `(href, node) => void` | 接管普通同窗链接。没有链接的节点使用 `onSelect` |
| `closeOnSelect` | `boolean`，默认 `true` | 选中步骤后是否关闭弹窗。原生跨页导航仍会离开页面 |

### FlowNode<Data>

| 字段 | 说明 |
| --- | --- |
| `id: string` | 必填，整张图中唯一且非空。即使隐藏也要唯一 |
| `label: string` | 必填。节点的可见名称，建议动宾短语 |
| `description?: string` | 一句话说明入口用途。会参与搜索 |
| `keywords?: readonly string[]` | 别名、缩写、拼音或其他语言关键词 |
| `icon?: ReactNode` | 应用提供的图标，优先级高于 symbol。无图标时使用可见步骤序号 |
| `symbol?: FlowSymbol`、`tone?: FlowTone` | 可序列化的图标名和色调名。用导出的 `flowSymbols`、`flowTones` 枚举选项，详见 [DSL](DSL.md) |
| `href?: string` | 相对路径、查询、片段、HTTP 或 HTTPS。空链接、解析失败和其他协议将禁用节点 |
| `target?: "_blank" 或 "_self"` | 新标签带 `noopener noreferrer`。默认同窗 |
| `hidden?: boolean` | 节点及其直接关系从当前图和搜索结果中移除 |
| `disabled?: boolean`、`disabledReason?: string` | 仍显示这一步，但用户无法打开它。禁用原因会替换原来的说明 |
| `status?: "done" 或 "warning"` | 根据记录标出已完成或需留意的步骤。访问权限单独设置 |
| `data?: Data` | 随节点传给回调的数据，比如路由名称。不参与默认搜索 |

`FlowEdge` 包含必填字符串 `source` 和 `target`，可选 `label?: string` 和 `dashed?: boolean`。两端使用同一个 ID 就能画出自环，例如 `{ source: "execution", target: "execution", label: "结果不确定时重试原请求" }`。权限过滤后即使只剩这一步，自环也会保留。隐藏该步骤会移除它的所有连线。

内嵌图和弹窗都会把长条件换行显示。列表和读屏说明用「回到本步骤」标出自环，并保留完整条件。可以传入 `labels={{ loop: "重试本步骤" }}` 修改提示。连线只说明流程，组件不会自动重试。

## 打开、关闭与交互

| 属性 | 默认值 | 说明 |
| --- | --- | --- |
| `trigger` | 内置按钮 | 传入一个能转交 ref 和事件属性的按钮元素。设为 `false` 时仅由外部控制或快捷键打开 |
| `open` | 未设置 | 受控模式下由应用传入布尔值并负责更新 |
| `defaultOpen` | `false` | 非受控模式下的首次状态 |
| `onOpenChange` | 无 | `(open: boolean) => void`。报告打开或关闭请求 |
| `openOnHover` | `true` | 鼠标移动进入触发器时延迟打开，轻触和键盘不依赖悬停 |
| `hoverDelay` | `420` | 毫秒，负值按零处理。移出或按下鼠标时取消倒计时 |
| `hotkey` | 无 | 单字符，如 `"k"` 代表 Ctrl / ⌘ + K。默认不监听，忽略其他输入控件及其他对话框 |
| `container` | `document.body` | 指定 Portal 挂载的 HTMLElement。在客户端可用后传入 |
| `searchable` | `true` | 是否显示搜索框。关闭搜索会清空之前的关键词 |
| `filter` | `matchesNode` | `(node, query) => boolean`，只在非空关键词时调用。收到去首尾空格的查询 |
| `onQueryChange` | 无 | `(query: string) => void`，输入或清空时收到原始值。关闭弹窗时清空搜索词 |
| `locale` | `"zh-CN"` | `zh` 前缀使用中文词条，其余使用英语，并写入面板 `lang` |
| `labels` | 按语言决定 | `Partial<FlowLabels>`，可覆盖按钮文案、步骤计数和键盘提示。步骤文字从 `nodes` 读取 |

每次打开弹窗，搜索词和视图都会重置。用鼠标时，焦点先放在搜索框。触屏设备或关掉搜索时，焦点先放在可用步骤上。靠悬停或快捷键打开弹窗后，关闭时焦点会回到原来的控件。如果控件已经移除，就由 Radix Dialog 恢复焦点。

内嵌图可以放在表单里。搜索框按回车时只激活可用结果，无匹配、只有禁用项或带修饰键时不提交外层表单。输入法组词期间由输入法处理回车。启用 TypeScript 的 `exactOptionalPropertyTypes` 时，仍可用 `currentId={undefined}` 清除从配置展开的当前步骤。

### 导航顺序

1. 禁用项和无效链接不触发任何动作。对有链接的节点使用修饰键点击、中键或右键菜单时，保留浏览器的链接行为。
2. 普通点击或回车先调用 `onSelect`。只有同步的 `false` 能拦截。需要异步确认时先同步拦截，再由应用更新 `open` 和路由。
3. 未拦截且允许关闭时请求关闭。存在 `href`、提供了 `navigate` 且目标非新窗口时，阻止原生跳转并调用 `navigate`。其余链接交给浏览器。
4. 步骤没有 `href` 时，在 `onSelect` 里处理操作。省略回调时，组件只根据 `closeOnSelect` 决定是否关闭。带链接时把跳转留给 `navigate`，这样每次只会跳转一次。

## 布局和样式

| 属性 | 可选值或类型 | 默认值 |
| --- | --- | --- |
| `layout` | `auto`、`wrap`、`horizontal`、`vertical`、`list` | `auto` |
| `targetHeight` | 折行时尽量达到的高度，正整数，单位为 CSS 像素 | `maxHeight` 的值，未设上限时为 `360` |
| `maxHeight` | 折行时整个组件的高度上限，正整数，单位为 CSS 像素 | 不限 |
| `showViewToggle` | 布尔值，搜索中、无关系、强制列表或自动回退时隐藏 | `true` |
| `edgeStyle` | `curve`、`step`、`straight`，控制相邻层的连线，跨层保留路由折点 | `curve` |
| `animateEdges` | 布尔值，启用流动虚线，尊重减少动态效果 | `false` |
| `appearance` | `FlowAppearance`，可复用的主题配置，详见[样式表](theming.md) | 不指定皮肤时保留经典样式 |
| `theme` | `light`、`dark`、`system` | `system` |
| `density` | `comfortable`、`compact` | `comfortable` |
| `tokens` | `FlowTokens`，19 个可选 CSS 字符串 | 见[主题表](theming.md) |
| `classNames` | `Partial<Record<FlowPart, string>>` | 无 |
| `styles` | `Partial<Record<FlowPart, CSSProperties>>` | 无 |
| `renderNode` | `(context: NodeContext<Data>) => ReactNode` | 默认图标、文案和状态 |
| `renderFooter` | `(context: FooterContext<Data>) => ReactNode` | 默认键盘提示，返回 `null` 隐藏 |

`NodeContext` 包含 `node`、`active`、`current`、`view`（`diagram` 或 `list`）及 `defaultContent`。步骤本身已经是链接或按钮，在里面放上能读出名称的文字即可。`FooterContext` 提供 `activeNode`（可能为空）、`query`、`count` 和 `defaultContent`。

自动布局会按画布实际宽度和节点实测高度选择横向或纵向。放不下时用带前序信息的列表。强制方向允许画布内部滚动。搜索结果始终使用列表。无连线时不绘制假箭头。

### 在固定宽度内折行

如果帮助页给流程图留了 960 × 360 像素，先试试[文件交付示例](../examples/dsl/delivery.flow.json)。把源文件作为 `definition` 传入。页面已有标题时，可以把空间留给流程图。

```tsx
<InlineHelpfulFlow
  {...compileFlow(definition)}
  layout="wrap"
  targetHeight={300}
  maxHeight={360}
  showHeader={false}
  searchable={false}
  renderFooter={() => null}
/>
```

`wrap` 根据容器宽度和实际文字尺寸分行。第一行从左往右，下一行沿箭头从右往左。分支、汇合、跨行返回和自环保留各自的条件。多条分支跨行汇入同一步骤时，每条箭头分开落在节点边缘。调整容器宽度会重新排版，键盘顺序仍由步骤数组决定。

上例优先按 300px 排版，必要时可用到 360px。组件会试排不同的节点宽度和条件宽度，收紧间距，调整分行位置。文字保持原字号，长条件换行显示。两个高度只对 `wrap` 生效。

- `targetHeight` 是布局目标。只设目标时，内容多的图可以自然增高。内嵌图按整个组件计算目标，弹窗按画布计算。
- `maxHeight` 是硬上限。标题、搜索、底栏、边框和内边距都算在内。只传 `maxHeight={360}` 即可把目标和上限都设为 360px。目标高于上限时，以上限为准。
- 在上限内仍无法排下时，组件会提示空间不足。内嵌图可点「查看完整流程」，在独立弹窗中查看，原区域保持限高。容器变宽后组件会重新尝试排版。用 `labels.insufficientSpace` 和 `labels.openFull` 可以修改提示和按钮文案。

验收时用实际字体和最长文案检查。设了上限后，测量完成的 `.helpful-flow-fit` 上会有 `data-fit="fit"` 或 `data-fit="overflow"`。要确认整图可见，同时检查前者和 `data-view="diagram"`，并核对节点与连线。提示状态不算整图显示成功。

**从 0.5 升级**　原先的 `maxHeight` 表示布局目标。要保留自然增高的行为，请把它改为 `targetHeight`，省略 `maxHeight`。

## 工具导出

- `prepareFlow(nodes, edges?)` 返回可见的 `{ nodes, edges }`。空白或重复 ID 抛出配置错误，缺失端点的连线忽略。可在读取配置时提前调用。
- `matchesNode(node, query)` 对名称、说明和别名做 NFKC 归一化与小写转换。空格分开的词必须全部匹配同一步骤。每个词先按原文查找，没找到才尝试拆分。例如，步骤名是「收货入库」，别名有「验收」，输入「验收入库」也能找到它。
- 连写的词必须能完整拆成至少两段，每段至少两个字符。汉字、日文假名和韩文可以匹配连续片段，英文等按完整单词组合。不会跨步骤拼接，也不会略过不认识的字。拆分仅用于归一化后长度不超过 64 个 UTF-16 代码单元的字母和数字串，原文匹配没有这个限制。
- `zhCN` 和 `enUS` 是内置的中英文文案。用 `labels` 修改当前组件的文字，其他流程图仍沿用默认值。
- 类型还包括 `FlowTheme`、`FlowLayout`、`FlowPart`、`EdgeStyle`、`FlowLabels`、`NodeContext` 和 `FooterContext`。

## 本地智能体

从 `helpful-flow/agent` 导入只读函数，无需加载 React、DOM 或文件系统。支持编译后的流程和已有组件的流程数据。

| 函数 | 用法 |
| --- | --- |
| `getAgentContext(flow, options?)` | 输入 `title`、`nodes`、可选的 `edges` 和 `currentId`。复用 `prepareFlow`，返回 `AgentContext` |
| `serializeAgentGuide(context, locale?)` | 将查询结果转为 Markdown 字符串，适合写入 `llms.txt`。以 `zh` 开头的语言用中文提示，其余默认英文。步骤内容保留原文 |

`AgentOptions` 可以带 `query` 或 `id`，同时指定会抛出 `TypeError`。`query` 使用 `matchesNode`，还会匹配完整 ID 和站内地址。用 `id` 精确查找一个步骤。省略筛选或搜索词为空时返回全部可见步骤。`tools?: ReadonlyMap<string, AgentTool>` 按完整 ID 关联工具名 `name` 和可选的必填参数名列表 `required`。

`AgentContext` 包含 `version: 1`、`title`、可见的 `currentId`（若有）和按原顺序排列的 `steps`。每个 `AgentStep` 的 `upstream`、`downstream` 只列出直接相邻的步骤。每条 `AgentConnection` 的 `condition` 来自连线标签。无匹配时 `steps` 为空。

只返回站内路径、查询或锚点。禁用项省略 `href` 和 `tool`，保留 `disabled` 和原因。节点的 `data`、图标和样式不进入结果。[本地查询、工具绑定和权限示例](local-agents.md)

## DSL 子路径

| 入口 | 对外 API |
| --- | --- |
| `helpful-flow/dsl` | `compileAppearance(input)`、`compileFlow(input)`、`loadFlow(url, options?)`、`serializeFlow(flow, format)`、`FlowDslError`，不加载 React 运行时 |
| `helpful-flow/dsl` 的类型 | `FlowDefinition`、`ModularFlowDefinition`、`FlowModule`、`FlowStep`、`FlowPath`、`CompiledFlow`、`LoadFlowOptions` |
| `helpful-flow/remote` | `RemoteHelpfulFlow` 与 `RemoteHelpfulFlowProps`。`src` 必填，换源时清空搜索与临时视图，支持 `preload`、`messages` 和 `onLoadError` |
| `helpful-flow/schema.json` | 供编辑器和校验工具使用的 JSON Schema 2020-12 |

[完整规范与 CLI 用法](DSL.md) 覆盖动态获取、构建期编译、加载失败、权限隔离与静态模块拆包。
