# HelpfulFlow API 参考 · 0.3

```tsx
import { InlineHelpfulFlow, HelpfulFlow, enUS, zhCN, matchesNode, prepareFlow } from "helpful-flow";
import type { HelpfulFlowProps, FlowEdge, FlowNode, FlowTokens } from "helpful-flow";
import "helpful-flow/styles.css";
```

组件是命名导出。`HelpfulFlow<Data>` 的泛型会从节点推断，默认 `unknown`。运行时依赖宿主提供的 React 和 React DOM。

## 选择容器

`HelpfulFlow<Data>` 在标题旁放置入口，在 Radix Dialog 中显示图。`InlineHelpfulFlow<Data>` 直接渲染一个有名称的 section。两者共用数据、搜索、键盘、部位和激活顺序。

`InlineHelpfulFlowProps<Data>` 额外支持 `showHeader?: boolean`，默认显示标题、计数及视图切换。设为 false 时标题仍是辅助技术可读的区域名称。可搭配 `searchable={false}`、`renderFooter={() => null}` 只保留图。内嵌图不接收 trigger、open、defaultOpen、onOpenChange、openOnHover、hoverDelay、hotkey、container、closeOnSelect。不主动聚焦，不因点击画布而消失。SSR 先输出可读的关系清单，客户端测量宽度后按需转为图。

## 数据与动作

| 属性 | 类型与默认值 | 语义 |
| --- | --- | --- |
| `title` | `string`，必填 | 可见标题与对话框的无障碍名称 |
| `nodes` | `readonly FlowNode<Data>[]`，必填 | 顺序决定键盘遍历与搜索结果顺序。用新数组更新数据 |
| `edges` | `readonly FlowEdge[]`，省略时顺序连接 | `[]` 表示独立入口，显式关系允许分支和汇合 |
| `currentId` | `string \| undefined`，可显式清除配置中的默认值 | 标记所在步骤。打开时优先高亮此项，缺失或禁用时选择第一个可用节点 |
| `onSelect` | `(node) => void` 或 `(node) => boolean` | 激活前同步调用，返回 `false` 阻止默认跳转与关闭 |
| `navigate` | `(href, node) => void` | 接管普通同窗链接。没有链接的节点使用 `onSelect` |
| `closeOnSelect` | `boolean`，默认 `true` | 是否在激活后请求关闭。原生跨页导航仍会离开页面 |

### FlowNode<Data>

| 字段 | 说明 |
| --- | --- |
| `id: string` | 必填，整张图中唯一且非空。即使隐藏也要唯一 |
| `label: string` | 必填。节点的可见名称，建议动宾短语 |
| `description?: string` | 一句话说明入口用途。会参与搜索 |
| `keywords?: readonly string[]` | 别名、缩写、拼音或其他语言关键词 |
| `icon?: ReactNode` | 宿主的装饰性图标，优先级高于 symbol。无图标时使用可见步骤序号 |
| `symbol?: FlowSymbol`、`tone?: FlowTone` | 可序列化的图标名和色调名。用导出的 `flowSymbols`、`flowTones` 枚举选项，详见 [DSL](DSL.md) |
| `href?: string` | 相对路径、查询、片段、HTTP 或 HTTPS。空链接、解析失败和其他协议将禁用节点 |
| `target?: "_blank" 或 "_self"` | 新标签带 `noopener noreferrer`。默认同窗 |
| `hidden?: boolean` | 节点及其直接关系从当前图和搜索结果中移除 |
| `disabled?: boolean`、`disabledReason?: string` | 节点依旧可见，不可激活。限制原因优先于说明 |
| `status?: "done" 或 "warning"` | 宿主提供的完成或提醒标记。不会自动推断，也不控制权限 |
| `data?: Data` | 透传宿主业务信息，例如类型化路由键。不参与默认搜索 |

`FlowEdge` 包含必填字符串 `source` 和 `target`，可选 `label?: string` 和 `dashed?: boolean`。来源或目标不可见时移除关系。标签应简短。图上超过十个字符会省略，关系文本保留完整文案。

## 打开、关闭与交互

| 属性 | 默认值 | 说明 |
| --- | --- | --- |
| `trigger` | 内置按钮 | 传入一个能转交 ref 和事件属性的按钮元素。设为 `false` 时仅由外部控制或快捷键打开 |
| `open` | 未设置 | 传入布尔值即进入受控模式。需要宿主更新此值 |
| `defaultOpen` | `false` | 非受控模式下的首次状态 |
| `onOpenChange` | 无 | `(open: boolean) => void`。报告打开或关闭请求 |
| `openOnHover` | `true` | 鼠标移动进入触发器时延迟打开，轻触和键盘不依赖悬停 |
| `hoverDelay` | `420` | 毫秒，负值按零处理。移出或按下鼠标时取消倒计时 |
| `hotkey` | 无 | 单字符，如 `"k"` 代表 Ctrl / ⌘ + K。默认不监听，忽略其他输入控件及其他对话框 |
| `container` | `document.body` | 指定 Portal 挂载的 HTMLElement。在客户端可用后传入 |
| `searchable` | `true` | 是否显示搜索框。关闭搜索会清空之前的关键词 |
| `filter` | `matchesNode` | `(node, query) => boolean`，只在非空关键词时调用。收到去首尾空格的查询 |
| `onQueryChange` | 无 | `(query: string) => void`，输入或清空时收到原始值。关闭时草稿随面板卸载 |
| `locale` | `"zh-CN"` | `zh` 前缀使用中文词条，其余使用英语，并写入面板 `lang` |
| `labels` | 按语言决定 | `Partial<FlowLabels>`，可覆盖按钮文案、步骤计数和键盘提示。节点文本由业务提供 |

触发打开后，新建画布。首次在精细指针设备上聚焦搜索框。没有搜索或主要指针为触屏时优先聚焦可用节点。关闭会销毁本次搜索和视图切换状态。通过悬停或快捷键打开时，关闭后优先把焦点还给原控件。若原控件已卸载，使用对话框的默认焦点恢复逻辑。

内嵌图可以放在表单里。搜索框按回车时只激活可用结果，无匹配、只有禁用项或带修饰键时不提交外层表单。输入法组词期间由输入法处理回车。启用 TypeScript 的 `exactOptionalPropertyTypes` 时，仍可用 `currentId={undefined}` 清除从配置展开的当前步骤。

### 导航顺序

1. 禁用项和无效链接不触发任何动作。对有链接的节点使用修饰键点击、中键或右键菜单时，保留浏览器的链接行为。
2. 普通点击或回车先调用 `onSelect`。只有同步的 `false` 能拦截。需要异步确认时先同步拦截，再由应用更新 `open` 和路由。
3. 未拦截且允许关闭时请求关闭。存在 `href`、提供了 `navigate` 且目标非新窗口时，阻止原生跳转并调用 `navigate`。其余链接交给浏览器。
4. 对无链接节点，宿主应在 `onSelect` 中处理动作。没有回调时仅遵循关闭策略。请勿同时在两个回调中执行同一次跳转。

## 布局和样式

| 属性 | 可选值或类型 | 默认值 |
| --- | --- | --- |
| `layout` | `auto`、`horizontal`、`vertical`、`list` | `auto` |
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

`NodeContext` 包含 `node`、`active`、`current`、`view`（`diagram` 或 `list`）及 `defaultContent`。自定义内容需要可读名称，避免嵌套链接和按钮。`FooterContext` 提供 `activeNode`（可能为空）、`query`、`count` 和 `defaultContent`。

自动布局会按画布实际宽度和节点实测高度选择横向或纵向。放不下时用带前序信息的列表。强制方向允许画布内部滚动。搜索结果始终使用列表。无连线时不绘制假箭头。

## 工具导出

- `prepareFlow(nodes, edges?)` 返回可见的 `{ nodes, edges }`。空白或重复 ID 抛出配置错误，缺失端点的连线忽略。可在读取配置时提前调用。
- `matchesNode(node, query)` 对名称、说明和关键词做 NFKC 归一化与小写转换，按空白拆词，要求全部命中。
- `zhCN`、`enUS` 为内置界面词条。覆盖实例时使用 `labels`，不要修改导出对象。
- 类型还包括 `FlowTheme`、`FlowLayout`、`FlowPart`、`EdgeStyle`、`FlowLabels`、`NodeContext` 和 `FooterContext`。

## DSL 子路径

| 入口 | 对外 API |
| --- | --- |
| `helpful-flow/dsl` | `compileAppearance(input)`、`compileFlow(input)`、`loadFlow(url, options?)`、`serializeFlow(flow, format)`、`FlowDslError`，不加载 React 运行时 |
| `helpful-flow/dsl` 的类型 | `FlowDefinition`、`ModularFlowDefinition`、`FlowModule`、`FlowStep`、`FlowPath`、`CompiledFlow`、`LoadFlowOptions` |
| `helpful-flow/remote` | `RemoteHelpfulFlow` 与 `RemoteHelpfulFlowProps`。`src` 必填，换源时清空搜索与临时视图，支持 `preload`、`messages` 和 `onLoadError` |
| `helpful-flow/schema.json` | 供编辑器和校验工具使用的 JSON Schema 2020-12 |

[完整规范与 CLI 用法](DSL.md) 覆盖动态获取、构建期编译、加载失败、权限隔离与静态模块拆包。
