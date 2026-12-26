# 复用内容模块和样式

以「AI 内容创作」为例。创作、编辑、归档由不同团队维护。编辑团队可以单独维护步骤，宿主决定完成编辑后去发布、归档，还是返回。品牌设置只负责展示。

## 从空白流程开始

1. 点左上角流程名，选择「新建流程」，输入「发布讲义」。可以沿用正在预览的样式。新流程保存在独立的浏览器内存草稿中。
2. 在「内容」填入第一步「输入标题」，模块 ID 填 write，步骤 ID 填 start。确认后，第一步成为默认位置。
3. 选中「输入标题」后点「添加步骤」，创建 write 模块的 compose 步骤「手动排版」。再选中「输入标题」，用新模块 ID ai 和步骤 ID compose 创建「自动排版」。保留「从『输入标题』连入」，填写分支条件「智能排版」。两个同名 ID 属于不同模块。
4. 从「自动排版」添加 share 模块的 pdf 步骤「导出」。选中「手动排版」，在「下一步」选择「导出」并添加连线。两条路线在导出步骤汇合。创建独立入口时，取消勾选「从…连入」。
5. 给「导出」补上真实站内地址，在「搜索别名」每行填写一个同义词，按「应用修改」。打开弹窗预览，搜索别名并按回车。工作台只切换位置。
6. 点某条路线旁的 × 可移除这条连线。展开「移除当前步骤」并确认会一并移除该步骤的所有连线，前后步骤不会自动接通。删除默认步骤后，需要重新选择默认位置。

用表单增删步骤或连线时，编辑器把顺序关系和字符串路径展开为显式连线。模块内关系放回模块，跨模块关系保留在顶层。未显示的步骤和未删除的关联仍保留在源文件中。只改外观和说明时保留原先的路径写法。

## 用工作台试走

运行 `npm run dev`，或打开离线的 `preview/HelpfulFlow-Studio.html`。左上角选择「AI 内容创作」。

1. 在「内容」选中「手动编辑」，把说明改成「补充封面与图片来源」，点「应用修改」。在「内容模块」下载 edit。这个文件保留模块内的步骤、路径和入口，不含跨模块连线。
2. 左上角切换到「内容发布流程」。用顶栏的「导入」打开刚才的 `edit.module.json`。工作台生成新草稿，原图仍在下拉列表里。旧的平铺步骤默认进入 main 模块。新模块与原模块之间暂时没有连线。
3. 在「内容」选择「发布记录」，滚到「下一步」，选目标「手动编辑」，输入条件「再次编辑」，点「添加连线」。试走这条路径。模块内的连线也可从这里增删。
4. 导入 [forest.appearance.json](../examples/dsl/forest.appearance.json)。图变为紧凑、绿色、折线布局。内容、当前页和业务链接保持不变。
5. 用「获取代码 → 流程 JSON」下载组合后的源文件并重新导入。检查两组步骤、跨模块条件和样式。用「弹窗组件」或「内嵌组件」拿到自包含数据的 TSX。导出实际链接，接入前必须核对每个地址。

| 文件 | 包含什么 | 如何复用 |
| --- | --- | --- |
| `*.flow.json` | 一张完整图的可编辑源文件，包含关系和可选外观 | 工作台、CLI、`compileFlow`、`RemoteHelpfulFlow` |
| `*.module.json` | 一个模块的 id、steps 和可选 paths | 导入另一张图或拼进 modules 数组 |
| `*.appearance.json` | 一份样式对象 | 导入替换当前样式，或调用 `compileAppearance` |
| `*.ts` / `*.mjs` / 编译后的 `*.json` | 展平后的组件参数 | 直接展开到组件上。保留源文件用于再次编辑 |
| `Workflow.tsx` | React 示例及当前配置 | 使用有 CSS 导入支持的 React 构建工具，替换为宿主路由与当前页 |

工作台通过文件名后缀区分三种输入。样式和内容的修改写入内存草稿。未按「应用修改」的表单内容会在切换步骤时丢弃。刷新前请保存源文件。没有自动上传、远程引用或代码求值。

## 同名模块和版本更新

再次导入一个同名模块，工作台保留原流程，在新草稿中组合内容。

- **作为新模块导入**　把同一个编辑模块复用两次，或把两个平铺流程拼起来。工作台会建议一个未用过的 ID，例如 `main-2`。确认后再从「下一步」连接两组步骤。
- **在新草稿中更新同名模块**　适用于已有模块的流程。模块内步骤和连线整体换成新版本，原有跨模块连接和默认步骤仍需有效。若旧流程引用了新模块里已移除的步骤，组合会停止，并指出失效的字段和 ID。修正引用后可重新导入。

模块下载会把顶层路径中属于该模块的内部连线一起导出，保留条件和虚线。只在模块之间起作用的连接仍留在主图。含顶层路径时，下载的内部连线会展开为对象。普通平铺流程自动使用 main 前缀。若步骤 ID 长度为 60 至 62 个字符，则使用单字母 m 前缀。更长的平铺 ID 仍可直接使用，但在组合模块前需缩短至 62 个字符并同步修改引用。

## 约定

- v1 文档的顶层必须有 version 和 title。steps 与 modules 只能选一项。两种格式都支持空数组，用于展示空状态。
- 模块的 id 在图中唯一，遵循[步骤 ID 规则](DSL.md)，额外禁止冒号。模块内步骤 ID 唯一，可以与其他模块重名。编译后 ID 为 `模块ID:步骤ID`，拼接后仍需满足 64 字符上限。
- 每个模块独立决定内部连线。省略 paths 时只在本模块内按顺序连接，空数组保留并列入口。模块内部使用本地 ID。
- 顶层 paths 追加显式关系，currentId 与顶层路径都用完整 ID。省略顶层 paths 不会在相邻模块间建立连接。模块、步骤均按输入顺序展开，键盘遍历与之相同。
- 全图最多 64 个模块、64 个步骤、128 条去重后的有向边。单个 paths 最多 128 项。每个文本输入和远程响应上限为 256 KiB。重复声明同一条边必须标注相同的条件和虚线语义。
- 同时存在顶层外观字段与 appearance 时，顶层 theme、density、edgeStyle 优先。工作台编辑外观时将旧字段合并进 appearance。layout 单独保存，试走、缩放和临时切换视图只影响预览。
- 先展开原始关系，再过滤隐藏端点。主机应在服务端移除无权访问的数据。避免将隐藏内容写入公开静态文件。

## 在代码里组合

以下代码可以放进使用 TypeScript 的应用。多个模块可以拆成不同文件，放到同一个数组里。使用 JSON 导入时由构建工具启用 JSON 模块支持，或先读取文本再校验。

```tsx
import { InlineHelpfulFlow, type FlowAppearance } from "helpful-flow";
import { compileFlow, type FlowModule, type ModularFlowDefinition } from "helpful-flow/dsl";
import "helpful-flow/styles.css";

const writing = {
  id: "write",
  steps: [
    { id: "start", label: "输入主题", href: "/brief" },
    { id: "draft", label: "生成初稿", href: "/draft", symbol: "sparkles" },
  ],
} satisfies FlowModule;

const editing = {
  id: "edit",
  steps: [
    { id: "start", label: "编辑正文", href: "/edit" },
    { id: "publish", label: "发布文章", href: "/publish" },
  ],
} satisfies FlowModule;

const source = {
  version: 1,
  title: "内容创作",
  modules: [writing, editing],
  paths: ["write:draft -> edit:start"],
} satisfies ModularFlowDefinition;

const flow = compileFlow(source);
const brand = { skin: "soft", accent: "#14986e" } satisfies FlowAppearance;

export function Guide({ page }: { page: string }) {
  return <InlineHelpfulFlow {...flow} currentId={page} appearance={brand} />;
}
```

两个模块都使用 start，展开后分别为 `write:start` 和 `edit:start`。替换第二个模块前确认所有外部引用仍然存在。要以多个 JSON 文件为来源，先在应用构建期组合完整文档，再用 CLI 验证和编译。CLI 本身不会沿配置读取其他路径。

```sh
npx --no-install helpful-flow check workflow.flow.json edit.module.json workflow.appearance.json
npx --no-install helpful-flow compile workflow.flow.json -o src/generated/workflow.ts
```

0.2 的平铺图可以原样使用。旧编译器会拒绝 modules、appearance、symbol 和 tone。需要新字段时先更新读取这些数据的应用，再切换配置。
