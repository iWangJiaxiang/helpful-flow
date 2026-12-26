# 主题与自定义

## 多项目复用

每个项目集中定义一份 `FlowTokens`，在各功能入口传入同一对象。基础样式只需在应用入口导入一次。下面的品牌色使用 `light-dark()` 同时覆盖两种明暗方案。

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

如果应用有自己的深色开关，直接把 `theme` 绑定到它。`system` 使用浏览器配色偏好。面板、遮罩和触发器分处不同 DOM 位置，实例的 `tokens` 同时写入三个根元素。只在触发器祖先声明的局部变量通常无法跨越 Portal，建议用 `tokens`、根级品牌变量或 `container`。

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

`styles` 是部位内联样式，`classNames` 追加类名，`data-helpful-flow` 提供稳定的部位选择器。未传 `tokens` 时可通过同一部位的 CSS 变量覆盖默认值。自定义 CSS 放在默认样式之后，保持焦点轮廓和可见的禁用说明。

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

状态属性包括根元素的 `data-theme`、`data-density`，视口的 `data-view`，节点的 `data-id`、`data-active`、`data-current`、`data-status`，线条的 `data-active`、`data-dashed`、`data-animated`。节点状态值为 `open`、`lock`、`done` 或 `warning`。面板宽度使用 `tokens.width`，不要在画布上强制改写定位尺寸。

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

沿用默认内容时，直接返回 `defaultContent`。自定义内容放在原生按钮或链接内部，应提供可见文字。使用高对比度主题和实际长文案检查换行。优先保持选中前后的尺寸一致，否则移动焦点会反复触发布局。自定义触发器需要接受 ref 及注入的事件，并转交到真实按钮。

## 可独立交付的样式

`FlowAppearance` 一份配置可以同时给 `InlineHelpfulFlow`、`HelpfulFlow`、`RemoteHelpfulFlow` 使用。工作台可以保存和导入 `*.appearance.json`，包含相同字段。旧项目不传 skin 会保留经典风格。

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
| accent | 六位十六进制颜色，如 `#14986e`。需要 light-dark 等 CSS 表达式时改用宿主 tokens |
| nodeRadius | 0 到 28 的整数，单位为像素 |
| grid | 布尔值。minimal 默认关闭点阵，其他风格默认开启 |
| theme | light、dark、system |
| density | comfortable、compact |
| edgeStyle | curve、step、straight |
| animateEdges | 布尔值。开启时仍尊重减少动态效果设置 |

对于 JSON 文本或对象，先调用 `compileAppearance(value)`，从 `helpful-flow/dsl` 导入。未知字段、任意 CSS、错误类型和越界半径将抛出含字段路径的 `FlowDslError`。若要设置项目字体、弹层层级、品牌渐变或自定义类名，留在可信的 React 代码里。默认样式会根据明暗模式为小字、焦点和连线单独调整品牌色的亮度，保留原始 accent 变量。覆盖背景或文案颜色后仍需检查两种模式下的对比度。

同一属性的优先级为组件顶层参数、appearance、内置默认值。变量依次由皮肤、appearance 的颜色与圆角、宿主 tokens、各根的内联 styles 覆盖。远程组件优先采用宿主设置。对于 theme、density 和 edgeStyle，优先级从高到低为宿主顶层参数、宿主 appearance、远端顶层参数、远端 appearance。其余 appearance 字段由宿主逐项覆盖远端配置。图标显示顺序为 React icon、内置 symbol、步骤序号。tone 仅作装饰，当前、禁用、已完成与提醒标记独立存在。

完整样式入口 `helpful-flow/styles.css` 按顺序引入基础布局和皮肤。已有设计系统可只引入 `helpful-flow/styles/base.css`，按需再引入 `helpful-flow/styles/skins.css`。组件没有全局 reset。内嵌根使用 `inline` 部位，所有主题根有 `data-skin`、`data-grid`，有色调的节点另有 `data-tone`。
