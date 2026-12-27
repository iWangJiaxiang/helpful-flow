# 快速开始

HelpfulFlow 把 React 应用里的页面连成一张流程图。用户可以顺着箭头找下一步，也可以搜到想去的页面，直接打开。[本地智能体](local-agents.md)也能查这张图，了解一个功能从哪里进入、接下来有哪些选择。

初稿写好了。试试「手动编辑」或「AI 润色」，再点「发布文章」，看看「当前」标记怎么移动。

<!-- live-flow -->

## 安装

在项目中运行下面的命令。React 和 React DOM 用相同版本。HelpfulFlow 支持 18.2 及以上的 18.x 和 19.x。

```sh
npm install helpful-flow
```

## 在标题旁添加入口

下面的例子会在「编辑校对」旁边加一个「业务流程」按钮。用 `currentId` 标出当前页面，把 `href` 换成你应用里的地址。样式在应用里引入一次就够了。

```tsx
import { HelpfulFlow, type FlowNode } from "helpful-flow";
import "helpful-flow/styles.css";

const steps: FlowNode[] = [
  { id: "draft", label: "生成初稿", href: "/draft" },
  { id: "review", label: "编辑校对", href: "/review" },
  { id: "publish", label: "发布文章", href: "/publish", keywords: ["发稿"] },
];

export function EditorHeader() {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <h1>编辑校对</h1>
      <HelpfulFlow title="文章发布流程" nodes={steps} currentId="review" />
    </header>
  );
}
```

打开流程图，输入「发稿」，按回车就能去「发布文章」。`keywords` 里可以放用户习惯说的词，这样他们忘了页面名称也能搜到。

默认情况下，步骤按数组顺序连接。传入 `edges={[]}` 可以让步骤各自独立。要画出开头那样的分支，点示例上方的「示例代码」看 `edges` 的写法。

## 选择展示方式

| 你想让用户怎么用 | 组件 | 导入路径 |
| --- | --- | --- |
| 点击标题旁的按钮打开流程图 | `HelpfulFlow` | `helpful-flow` |
| 边看帮助页边对照流程 | `InlineHelpfulFlow` | `helpful-flow` |
| 第一次打开时再下载流程文件 | `RemoteHelpfulFlow` | `helpful-flow/remote` |

三个组件共用一份样式。如果路由器用 `push` 打开页面，传入 `navigate={(href) => push(href)}`。用户还有没保存的草稿时，可以让 `onSelect` 同步返回 `false`，先留在当前页。详见[接入现有应用](integration.md)。

## 给本地智能体提供流程索引

[看 Codex 怎样办完一笔采购入库](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html?lang=zh&mode=codex)。我们只给新会话发了一句「PO-1024 的 12 箱货到了，帮我验收入库」。它自己找到采购图，核对了订单和合同，收货后又查了库存。实录保留了它第一次没搜到结果时的记录。

在工作台打开「AI 内容创作」，点 **AI 导航 → 查询步骤**，搜「人工编辑」。结果里可以看到「手动编辑」的上一步是「生成初稿」，下一步是「发布文章」。在 **流程索引** 下载 `llms.txt`，就能[把自己的流程交给本地助手](local-agents.md)。

## 编辑自己的流程

打开[工作台](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh)，点击左上角的流程名，选择「新建流程」。在「内容」里加步骤和分支，改好步骤名称后点「应用修改」，再到「样式」里换颜色。图画好后，点「获取代码」复制 React 组件。

想留到下次接着改？刷新前下载「流程 JSON」，下次导入这个文件就能继续。你也可以[把一组步骤用到另一张图里](modules.md)，或[让编程助手按现有页面画图](AI.md)。
