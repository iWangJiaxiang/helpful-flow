# 设计决策与实现依据

## 从现有业务系统学到什么

对已有的 42 个功能图入口进行只读梳理后，有三点值得保留。多数图只围绕少数动作，步骤名称与用途比技术对象更有帮助。流程、资源依赖和并列入口需要不同表达。权限、路由与业务状态必须由应用提供。

原有页面有的在图与仪表盘间切换，有的使用折叠区。节点详情还承担了说明和二次跳转的职责。新组件把说明前移到节点，将「打开流程」和「进入目标」作为默认路径。宿主页面保留自己的表格、筛选和表单。当前步骤和键盘选中项分开标注，浏览其他节点时不会丢失位置。

| 问题 | 采用的处理 | 代价和限制 |
| --- | --- | --- |
| 流程需要被发现，正文空间有限 | 标题旁显示图标和短文字，悬停延时打开，触屏点击 | 对鼠标敏感的产品可关掉悬停 |
| 图能解释业务，但熟练用户只想找入口 | 初始展示全貌，搜索后展示带来源的列表，清空恢复 | 搜索期间不绘制缺失节点之间的虚构关系 |
| 小屏不适合缩小画布 | 横向不足改纵向，再不足改清单 | 强制方向需要在画布内滚动 |
| 颜色变化不能改变业务含义 | 独立的当前标识、图标、文本、原生禁用与关系说明 | 宿主需校验自定义色和文案 |
| 其他命令菜单也会绑定 Ctrl / ⌘ + K | 全局快捷键默认关闭 | 集成者自行分配按键或传入受控开关 |

## GitHub 上参考的公开实现

| 公开来源 | 阅读重点 | 在本库中的取舍 |
| --- | --- | --- |
| [cmdk README](https://github.com/dip/cmdk/blob/main/README.md) | 搜索过滤、快捷键和部位属性 | 保留自定义过滤与键盘快速访问，节点保留原生链接和按钮 |
| [Radix UI Dialog 源码](https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/src/dialog.tsx) | Portal、焦点范围、焦点恢复和外部点击 | 直接使用 Dialog 原语，补充悬停与外部触发器恢复逻辑 |
| [React Flow 类型接口](https://github.com/xyflow/xyflow/blob/main/packages/react/src/types/component-props.ts) | 节点与边分离、受控输入、交互回调 | 接受数据模型，省去拖拽、连线编辑等编辑器行为 |
| [Mantine Styles API](https://github.com/mantinedev/mantine/blob/master/packages/@mantine/core/src/core/styles-api/styles-api.types.ts) | 类型化部位、样式与变量 | 通过 `FlowPart`、`tokens`、`classNames` 和 `styles` 提供实例级定制 |
| [Storybook Controls](https://github.com/storybookjs/storybook/blob/next/docs/essentials/controls.mdx) | args 与 argTypes 的交互配置 | 使用强类型场景，将颜色、线宽和圆角映射到真实组件参数 |

以上链接指向上游公开文件，内容可能随上游更新。实现独立编写，没有复制来源项目的组件、目录数据、图标或路由。运行时直接依赖 [Radix Dialog](https://github.com/radix-ui/primitives) 和 [Dagre](https://github.com/dagrejs/dagre)，示例图标使用 [Lucide](https://github.com/lucide-icons/lucide)。

## 代码组织

- `src/HelpfulFlow.tsx` 管理触发、受控状态、快捷键与 Dialog。关闭时画布子树卸载。
- `src/InlineHelpfulFlow.tsx` 提供常驻区域。`src/RemoteHelpfulFlow.tsx` 按打开状态或预加载设置读取配置，并复用弹层。
- `src/FlowBody.tsx` 维护本次查询、高亮和激活顺序。数据变化后选中项必须仍可见、可用。
- `src/model.ts` 处理词条、默认搜索、可见关系与链接协议。`src/types.ts` 是接口依据。
- `src/layout.ts` 使用临时图节点键调用 Dagre，避免把业务 ID 当内部图键。按宽度选择方向，按内容高度调整几何。
- `src/FlowCanvas.tsx` 使用 HTML 节点和装饰性 SVG 连接线。ResizeObserver 感知文字换行和内容变化。可读关系附在节点描述上。
- `styles.css` 与 `src/styles.ts` 定义独立部位和主题根，避免全局重置或必须安装特定设计系统。
- `examples/` 提供完全虚构的流程。`stories/` 使用相同示例，`scripts/build-demo.mjs` 生成无外部请求的单文件演示。

## 0.3 的复用边界

帮助页需要能持续参照的图，业务表单需要节省空间。InlineHelpfulFlow 直接输出带名称的区域，HelpfulFlow 使用对话框，两者共用 FlowBody。节点激活、键盘顺序、搜索和回退规则只有一套实现。内嵌图只在自己的视口内滚动，服务端首屏提供真实链接和关系文字。

内容以模块为单位交付，外观使用独立 JSON。组合前保留局部 ID，组合后使用限定 ID。跨模块引用由组合方维护，替换模块时通过同一个编译器检测断开的路径。皮肤选择与路由、授权和状态解耦。只允许配置中出现有限的视觉字段，高权限的 CSS 与 React 渲染留给宿主。工作台直接挂载正在开发的组件，导入和导出走实际编译器。

## 已知边界

该布局优先服务少量导航入口。很多平行边、环路、过长的条件文字和大型图仍可能出现连线交叉。建议按任务拆图，分支条件尽量短，复杂关系采用列表或专用流程建模工具。默认键盘顺序取自输入数组，分叉上下位置由布局算法决定。自定义主题、验证规则和语言需由各项目进行自己的可用性检查。

## DSL 的边界

配置使用标准 JSON，并增加顺序连线、路径展开和带标签的边。编辑器、后台、AI 或脚本均可生成同一格式。选择 v1 数字标识来区分配置变更与组件发版。结构由 JSON Schema 描述，跨记录引用、冲突与容量由同一个 `compileFlow` 检查。

`/dsl` 没有浏览器 UI 或 Node 文件系统依赖。CLI 只负责文件输入、输出和退出码，通过同一实现生成纯数据模块。`/remote` 提供面向 React 的 GET、取消、缓存和重试。渲染器保留 DOM 测量和无障碍交互。预编译固定配置语义，运行时仍能适配设备和品牌。

入口和原生组件分开导出，旧项目无需为静态图加载编译器。所有代码、主题变量和授权策略由应用控制。配置不能声明函数、样式脚本、HTML 或执行条件。
