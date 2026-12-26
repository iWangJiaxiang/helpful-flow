# 主题与自定义

## 多项目复用

把常用颜色和间距放进一个 `FlowTokens` 对象，传给每张图。应用里只需引入一次基础样式。下面用 `light-dark()` 给浅色和深色模式各选一个品牌色。

```tsx
import { HelpfulFlow, type FlowNode, type FlowTokens } from "helpful-flow";
import "helpful-flow/styles.css";

const brand = {
  accent: "light-dark(#126548, #81e0b5)",
  "node-radius": "6px",
  radius: "14px",
  width: "960px",
  "edge-width": "2px",
  font: 'Inter, "PingFang SC", system-ui, sans-serif',
} satisfies FlowTokens;

export function TeamFlow({ nodes }: { nodes: FlowNode[] }) {
  return (
    <HelpfulFlow
      title="团队开通流程"
      nodes={nodes}
      theme="system"
      tokens={brand}
      density="compact"
      edgeStyle="step"
      classNames={{ trigger: "team-entry", panel: "team-flow" }}
      styles={{ title: { fontWeight: 700 } }}
    />
  );
}
```

有深色模式开关时，把 `theme` 绑定到它。想跟随浏览器，就用 `system`。

如果按钮变了颜色，弹窗却没变，检查一下 CSS 变量定义在哪儿。弹窗通常通过 Portal 渲染在页面底部，读不到按钮父元素上的变量。把颜色写进 `tokens`，按钮、遮罩和弹窗就能共用。也可以在根元素上定义变量，或用 `container` 改变挂载位置。

## 变量清单

JS 键 `accent` 对应 CSS 变量 `--helpful-flow-accent`，所有键均使用相同前缀。传值为 CSS 字符串，长度要带单位，层级写成数字字符串。

| 键 | 用途 | 默认浅色 / 深色或公共值 |
| --- | --- | --- |
| `accent` | 重点、选中线、焦点 | `#2658cf` / `#95b6ff` |
| `accent-soft` | 选中底色 | 强调色与表面色混合，强调色占 9% |
| `surface` | 面板、节点 | `#fff` / `#202431` |
| `background` | 画布、轻底色 | `#f7f9fc` / `#151821` |
| `text`、`muted` | 正文、说明 | `#182339` / `#f3f6ff`，`#58667d` / `#b2bbce` |
| `border`、`grid` | 边框、网点 | `#dce2eb` / `#3b4356`，`#dbe2ed` / `#303745` |
| `edge`、`edge-width` | 连接线与线宽 | `#94a3bc` / `#78869f`，`1.65px` |
| `success`、`warning` | 完成、提醒 | `#087656` / `#56d9ae`，`#a45806` / `#ffbb71` |
| `overlay`、`shadow` | 遮罩背景和弹层阴影 | 透明深色、两层阴影 |
| `radius`、`node-radius` | 面板与节点圆角 | `19px`、`12px` |
| `width`、`z-index` | 面板最大宽度、遮罩层级 | `980px`、`1000`。面板层级额外加一 |
| `font` | 字体族 | 系统字体及中文回退字体 |

## 精确覆盖

用 `styles` 写内联样式，或用 `classNames` 加上自己的类名。要让一条 CSS 规则作用于所有步骤，可以选中 `[data-helpful-flow="node"]`。把规则放在默认样式之后，检查键盘焦点轮廓和禁用提示能否看清。

```css
.team-flow {
  --helpful-flow-grid: transparent;
}
.team-flow [data-helpful-flow="node"][data-current="true"] [data-helpful-flow="label"] {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.team-flow [data-helpful-flow="edge"][data-dashed] {
  stroke-dasharray: 2 5;
}
.team-entry:hover {
  text-decoration: underline;
}
```

| 区域 | 可覆盖的部位 `FlowPart` |
| --- | --- |
| 根元素 | `inline`、`trigger`、`overlay`、`panel` |
| 头部与搜索 | `header`、`title`、`tools`、`close`、`search`、`input` |
| 图与清单 | `viewport`、`canvas`、`edge`、`node` |
| 节点内容 | `icon`、`label`、`description`、`indicator` |
| 其他 | `empty`、`footer` |

状态属性包括根元素的 `data-theme`、`data-density`，视口的 `data-view`，节点的 `data-id`、`data-active`、`data-current`、`data-status`，线条的 `data-active`、`data-dashed`、`data-animated`。节点状态值为 `open`、`lock`、`done` 或 `warning`。面板宽度使用 `tokens.width`，画布的位置和尺寸由组件测量后计算。

## 替换内容

```tsx
<HelpfulFlow
  title="内容发布"
  nodes={steps}
  trigger={<button type="button">查看办理路径</button>}
  renderNode={({ node, current }) => (
    <span style={{ gridColumn: "1 / -1", display: "grid", gap: 4 }}>
      <strong>{node.label}</strong>
      <span>{node.disabled ? node.disabledReason : node.description}</span>
      {current && <small>当前页面</small>}
    </span>
  )}
  renderFooter={({ activeNode }) => (
    <span>{activeNode ? "打开 " + activeNode.label : "没有可用入口"}</span>
  )}
/>
```

沿用默认内容时，直接返回 `defaultContent`。自定义内容放在原生按钮或链接内部，应提供可见文字。使用高对比度主题和实际长文案检查换行。优先保持选中前后的尺寸一致，否则移动焦点会反复触发布局。自定义触发器需要接受 ref 及注入的事件，并传给按钮元素。

## 可独立交付的样式

想让帮助页和标题旁的弹窗用同一套颜色？把同一个 `FlowAppearance` 对象传给 `InlineHelpfulFlow`、`HelpfulFlow` 或 `RemoteHelpfulFlow`。在工作台点「保存样式」会得到包含相同字段的 `.appearance.json`。省略 `skin` 会保留经典风格。

```tsx
import { HelpfulFlow, type FlowAppearance } from "helpful-flow";
import "helpful-flow/styles.css";

const brand = {
  skin: "soft",
  theme: "system",
  accent: "#ed602c",
  nodeRadius: 16,
  grid: true,
  edgeStyle: "curve",
  animateEdges: false,
  density: "comfortable",
} satisfies FlowAppearance;

export function WritingFlow() {
  return <HelpfulFlow
    title="发布"
    nodes={[{ id: "write", label: "写文章", href: "/write" }]}
    appearance={brand}
    tokens={{ width: "1040px" }}
  />;
}
```

| 键 | 允许值与作用 |
| --- | --- |
| skin | soft 柔和阴影、minimal 极简细线、bold 描边与偏移阴影 |
| accent | 六位十六进制颜色，如 `#14986e`。需要 light-dark 等 CSS 表达式时改用组件的 `tokens` |
| nodeRadius | 0 到 28 的整数，单位为像素 |
| grid | 布尔值。minimal 默认关闭点阵，其他风格默认开启 |
| theme | light、dark、system |
| density | comfortable、compact |
| edgeStyle | curve、step、straight |
| animateEdges | 布尔值。开启时仍尊重减少动态效果设置 |

从 `helpful-flow/dsl` 导入 `compileAppearance`，传入 JSON 文本或对象。遇到陌生字段、CSS 片段、类型错误或超出范围的圆角值时，`FlowDslError.path` 会指出具体位置。字体、弹窗层级、渐变和自定义类名直接写在 React 或 CSS 里。

组件会按明暗模式调整小字、焦点和连线的亮度，保留原始 `accent`。换了背景或文字颜色后，分别在浅色和深色模式下检查对比度。

如果两处都改了同一个设置，可以按下面的顺序找出哪一处生效。

- 普通组件先看直接传入的属性，再看 `appearance`，最后用内置默认值。
- 远程组件的 `theme`、`density` 和 `edgeStyle` 依次看组件属性、组件的 `appearance`、远程文件顶层字段、远程文件的 `appearance`。其他样式字段优先使用组件里同名的设置。
- CSS 变量从皮肤开始，依次由 `appearance` 的颜色和圆角、`tokens`、根元素的内联 `styles` 覆盖。
- 步骤先显示 React `icon`，其次是内置 `symbol`，最后是序号。`tone` 只改变装饰色，当前、禁用、已完成和提醒各有标记。

完整样式入口 `helpful-flow/styles.css` 按顺序引入基础布局和皮肤。已有设计系统可只引入 `helpful-flow/styles/base.css`，按需再引入 `helpful-flow/styles/skins.css`。组件没有全局 reset。内嵌根使用 `inline` 部位，所有主题根有 `data-skin`、`data-grid`，有色调的节点另有 `data-tone`。
