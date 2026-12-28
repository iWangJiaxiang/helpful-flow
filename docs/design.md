# 设计决策与实现依据

## 从现有业务系统学到什么

我们看了原来系统里 42 个能打开流程图的地方。多数时候，用户只关心几件事，比如审批后要不要签合同、收货时去哪儿登记。图里的字最好跟页面上的按钮一致，这样到了下一页就能认出来。

有的页面把图放在仪表盘的另一个标签里，有的放在折叠栏里。点开步骤看完说明，还得再点一次才能去对应页面。HelpfulFlow 把说明放在步骤名下面，点一下就能过去。浏览其他步骤时，「当前」仍留在原位，边框则跟着鼠标或键盘移动。

| 问题 | 采用的处理 | 使用时要留意什么 |
| --- | --- | --- |
| 流程需要被发现，正文空间有限 | 标题旁显示图标和短文字，悬停延时打开，触屏点击 | 对鼠标敏感的产品可关掉悬停 |
| 图能解释业务，但熟练用户只想找入口 | 初始展示全貌，搜索后展示带来源的列表，清空恢复 | 清空搜索就能看回完整连线 |
| 小屏不适合缩小画布 | 横向不足改纵向，再不足改清单 | 强制方向需要在画布内滚动 |
| 颜色变化不能改变业务含义 | 独立的当前标识、图标、文本、原生禁用与关系说明 | 换色后检查文字和焦点是否清楚 |
| 其他命令菜单也会绑定 Ctrl / ⌘ + K | 全局快捷键默认关闭 | 集成者自行分配按键或传入受控开关 |

## GitHub 上参考的公开实现

| 公开来源 | 阅读重点 | 在本库中的取舍 |
| --- | --- | --- |
| [cmdk README](https://github.com/dip/cmdk/blob/main/README.md) | 搜索过滤、快捷键和部位属性 | 保留自定义过滤与键盘快速访问，节点保留原生链接和按钮 |
| [Radix UI Dialog 源码](https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/src/dialog.tsx) | Portal、焦点范围、焦点恢复和外部点击 | 直接使用 Dialog 原语，补充悬停与外部触发器恢复逻辑 |
| [React Flow 类型接口](https://github.com/xyflow/xyflow/blob/main/packages/react/src/types/component-props.ts) | 节点与边分离、受控输入、交互回调 | 组件负责显示，编辑步骤和连线放在工作台 |
| [Mantine Styles API](https://github.com/mantinedev/mantine/blob/master/packages/@mantine/core/src/core/styles-api/styles-api.types.ts) | 类型化部位、样式与变量 | 通过 `FlowPart`、`tokens`、`classNames` 和 `styles` 提供实例级定制 |
| [Storybook Controls](https://github.com/storybookjs/storybook/blob/next/docs/essentials/controls.mdx) | args 与 argTypes 的交互配置 | 使用强类型场景，将颜色、线宽和圆角映射到组件属性 |

弹窗和焦点管理用 [Radix Dialog](https://github.com/radix-ui/primitives)，步骤排版用 [Dagre](https://github.com/dagrejs/dagre)，演示里的图标来自 [Lucide](https://github.com/lucide-icons/lucide)。

## 代码组织

- `src/HelpfulFlow.tsx` 管理触发、受控状态、快捷键与 Dialog。关闭时画布子树卸载。
- `src/InlineHelpfulFlow.tsx` 提供常驻区域。`src/RemoteHelpfulFlow.tsx` 按打开状态或预加载设置读取配置，并复用弹层。
- `src/FlowBody.tsx` 维护本次查询、高亮和激活顺序。数据变化后选中项必须仍可见、可用。
- `src/model.ts` 处理词条、默认搜索、可见关系与链接协议。`src/types.ts` 是接口依据。
- `src/layout.ts` 使用临时图节点键调用 Dagre，步骤 ID 与内部图键分开。横排时在节点下方为自环留出空间，竖排时放在右侧。
- 选择 `wrap` 时，`src/wrap.ts` 按列计算分行位置，优先让分支留在同一行。目标高度不足时选用总高度更小的排法。相邻两行的箭头方向相反，转弯时为每条线留出空间，文字保持正向。
- `targetHeight` 决定试排目标，`maxHeight` 限制组件总高。`FlowCanvas.tsx` 测量工具栏和边距，再按候选宽度实测文字换行。折行后可以收紧空白区域，保留节点、箭头和完整条件。超出上限时保留测量区域，宽度或字体变化后可自动恢复。
- `src/FlowCanvas.tsx` 使用 HTML 显示节点和条件，用 SVG 绘制箭头。ResizeObserver 测量换行后的文字和节点尺寸。读屏器从节点描述中读取条件和方向。
- `styles.css` 与 `src/styles.ts` 定义独立部位和主题根，样式仅作用于组件内部。
- `examples/` 提供采购、写作和团队示例。`stories/` 使用相同示例，`scripts/build-demo.mjs` 生成无外部请求的单文件演示。

## 哪些代码可以共用

读帮助文档时，图放在正文里，随时可以对照。填表时，标题旁留个按钮，需要时再打开弹窗。`InlineHelpfulFlow` 和 `HelpfulFlow` 都用 `FlowBody`，所以同一个词能搜到相同的步骤，按键和跳转方式也一致。服务端先把内嵌图渲染成带链接的列表。

假设文章和讲义共用一段校对流程。校对组只管模块内的步骤，文章和讲义各自决定校对完去哪儿。替换模块后，编译器会检查这些连线。样式单独存成文件，给另一张图换配色时，步骤和地址保持原样。工作台的预览和导出都用这套组件和编译器。

## 图太复杂时怎么读

一张图里如果有很多回路，或者箭头上的条件太长，线就容易交叉。可以按任务拆成几张图，或切到列表看每一步从哪里来。键盘按数组顺序移动。分支在屏幕上的上下位置则由布局算法决定。

## 流程文件里放什么

流程文件用标准 JSON。无论是从工作台导出，还是用脚本生成，都能用 JSON Schema 检查字段，再用 `compileFlow` 检查步骤引用、连线冲突和数量限制。文件里的 `version` 记录格式版本，跟 npm 发布版本分开。

`/dsl` 可以在浏览器和 Node 中运行。CLI 负责读写文件和返回退出码。`/remote` 负责下载、取消、重试和缓存。浏览器拿到步骤后，再根据文字和屏幕宽度排版。

静态图可以直接导入预编译结果，浏览器就少加载一个编译器。流程文件只存数据。函数、HTML、CSS 和权限判断放在应用代码里。
