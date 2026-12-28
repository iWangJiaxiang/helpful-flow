# 复用内容模块和样式

写文章和发讲义都要校对。把校对的几个步骤存成一个模块，两张图就能共用。每张图分别决定校对后去哪儿。如果只想沿用颜色、间距和连线，存一份样式就够了。

## 从空白流程开始

1. 打开[工作台](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh)，点左上角的流程名，选「新建流程」。输入「发布讲义」，选择是否沿用当前样式。
2. 在「内容」填入第一步「输入标题」，模块 ID 填 write，步骤 ID 填 start。确认后，第一步成为默认位置。
3. 选中「输入标题」，点「添加步骤」，创建「手动排版」，模块 ID 用 `write`，步骤 ID 用 `compose`。再选一次「输入标题」，添加「自动排版」，这次用 `ai` 和 `compose`。保留从「输入标题」连到新步骤的勾选项，填上条件「自动排版」。这两个 `compose` 在不同模块里，可以同名。
4. 从「自动排版」添加 share 模块的 pdf 步骤「导出」。选中「手动排版」，在「下一步」选择「导出」并添加连线。两条路线在导出步骤汇合。创建独立入口时，取消勾选从上一步连线的选项。
5. 给「导出」填上站内地址。在「搜索别名」里填「下载」，点「应用修改」。打开「弹窗预览」，搜「下载」再按回车。预览会移到「导出」，你仍在工作台里。
6. 点某条路线旁的 × 可移除这条连线。展开「移除当前步骤」并确认会一并移除该步骤的所有连线，前后步骤不会自动接通。删除默认步骤后，需要重新选择默认位置。

用表单增删步骤或连线时，编辑器把顺序关系和字符串路径展开为显式连线。模块内关系放回模块，跨模块关系保留在顶层。未显示的步骤和未删除的关联仍保留在源文件中。只改外观和说明时保留原先的路径写法。

## 把编辑步骤加到另一张图

下面试着把一组编辑步骤放进另一张图。打开[工作台](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh)，或在仓库里运行 `npm run dev`。左上角选「AI 内容创作」。

1. 在「内容」选中「手动编辑」，把说明改成「补充封面与图片来源」，点「应用修改」。在「内容模块」下载 edit。这个文件保留模块内的步骤、路径和入口，不含跨模块连线。
2. 左上角切换到「内容发布流程」。用顶栏的「导入」打开刚才的 `edit.module.json`。工作台生成新草稿，原图仍在下拉列表里。旧的平铺步骤默认进入 main 模块。新模块与原模块之间暂时没有连线。
3. 在「内容」选择「发布记录」，滚到「下一步」，选目标「手动编辑」，输入条件「再次编辑」，点「添加连线」。点一下「手动编辑」，看看连线是否接对了。模块内的连线也可从这里增删。
4. 导入 [forest.appearance.json](../examples/dsl/forest.appearance.json)。图变为紧凑、绿色、折线布局。内容、当前页和业务链接保持不变。
5. 点「获取代码」，下载「流程 JSON」。重新导入它，看看步骤、分支和样式是否都在。选「弹窗组件」或「内嵌组件」可以下载 TSX。组件会打开文件里的地址，放进应用前先逐一核对。

| 文件 | 包含什么 | 如何复用 |
| --- | --- | --- |
| `*.flow.json` | 一张完整图的可编辑源文件，包含关系和可选外观 | 工作台、CLI、`compileFlow`、`RemoteHelpfulFlow` |
| `*.module.json` | 一个模块的 id、steps 和可选 paths | 导入另一张图或拼进 modules 数组 |
| `*.appearance.json` | 一份样式对象 | 导入替换当前样式，或调用 `compileAppearance` |
| `*.ts` / `*.mjs` / 编译后的 `*.json` | 展平后的组件参数 | 直接展开到组件上。保留源文件用于再次编辑 |
| `Workflow.tsx` | React 示例及当前配置 | 使用有 CSS 导入支持的 React 构建工具，填入应用的路由和当前步骤 |

工作台根据文件名后缀识别流程、模块和样式。切换步骤前先点「应用修改」，否则刚填的内容会丢失。草稿存在当前页面里，刷新前记得下载源文件。

## 同名模块和版本更新

如果图里已经有 `edit`，再导入 `edit.module.json` 时，可以给它换个名字，也可以替换原来的模块。两种操作都会打开新草稿，原图留在流程菜单里。

- **作为新模块导入**　把同一个编辑模块复用两次，或把两个平铺流程拼起来。工作台会建议一个未用过的 ID，例如 `main-2`。确认后再从「下一步」连接两组步骤。
- **在新草稿中替换模块**　用新版的步骤和连线替换原模块。如果主图还连着 `edit:manual`，新版却把 `manual` 改了名，工作台会指出失效的字段和 ID。保留原 ID，或先改好主图的连线和默认步骤，再导入新版。

模块下载会把顶层路径中属于该模块的内部连线一起导出，保留条件和虚线。只在模块之间起作用的连接仍留在主图。含顶层路径时，下载的内部连线会展开为对象。普通平铺流程自动使用 main 前缀。若步骤 ID 长度为 60 至 62 个字符，则使用单字母 m 前缀。更长的平铺 ID 仍可直接使用，但在组合模块前需缩短至 62 个字符并同步修改引用。

## 约定

- v1 文档的顶层必须有 version 和 title。steps 与 modules 只能选一项。两种格式都支持空数组，用于展示空状态。
- 模块的 id 在图中唯一，遵循[步骤 ID 规则](DSL.md)，额外禁止冒号。模块内步骤 ID 唯一，可以与其他模块重名。编译后 ID 为 `模块ID:步骤ID`，拼接后仍需满足 64 字符上限。
- 每个模块独立决定内部连线。省略 paths 时只在本模块内按顺序连接，空数组保留并列入口。模块内部使用模块内的步骤 ID。
- 顶层 paths 追加显式关系，currentId 与顶层路径都用完整 ID。省略顶层 paths 不会在相邻模块间建立连接。模块、步骤均按输入顺序展开，键盘遍历与之相同。
- 全图最多 64 个模块、64 个步骤、128 条去重后的有向边。单个 paths 最多 128 项。每个文本输入和远程响应上限为 256 KiB。重复声明同一条边必须标注相同的条件和虚线设置。
- 同时存在顶层外观字段与 appearance 时，顶层 theme、density、edgeStyle 优先。工作台编辑外观时将旧字段合并进 appearance。`layout`、`targetHeight` 和 `maxHeight` 保存在流程顶层，点击步骤、缩放和切换视图只影响预览。
- 先连线，再移除隐藏的步骤。用户还能读到下载文件的内容，因此敏感数据要在服务端按权限过滤。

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

两个模块都有 `start`，合起来就是 `write:start` 和 `edit:start`。替换编辑模块时，主图还要能连到 `edit:start`。如果每个模块各存一份文件，构建时先把它们读进 `modules` 数组，再把完整流程交给 CLI。

```sh
npx --no-install helpful-flow check workflow.flow.json edit.module.json workflow.appearance.json
npx --no-install helpful-flow compile workflow.flow.json -o src/generated/workflow.ts
```

0.2 的平铺图可以原样使用。旧编译器会拒绝 modules、appearance、symbol 和 tone。需要新字段时先更新读取这些数据的应用，再切换配置。
