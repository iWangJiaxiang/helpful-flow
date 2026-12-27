# 让 AI 根据现有页面画流程图

已经有流程图，想让助手查找功能和调用应用里的工具？请看[本地 AI 导航](local-agents.md)。

## 先找到一件用户要完成的事

「稿子写好了，去哪儿发？」从这句话开始，让编程助手在项目里找出编辑器、发布页和发布记录。遇到自动保存这类后台操作，可以把结果写进说明。图上留给用户能点开的页面。

| 去哪里找 | 图上怎么写 | 怎么试 |
| --- | --- | --- |
| 路由和页面标题 | 用「编辑正文」这样的短语 | 打开、返回和刷新后，「当前」都跟着页面走 |
| 表单提示 | 用一句话说明来这里做什么 | 看完就知道是不是自己要找的页面 |
| 页面上的选项和权限检查 | 把选择条件写在箭头上，把不能操作的原因写在步骤下方 | 换个账号试试，看看能打开哪些页面 |
| 用户常说的词 | 给「发布文章」加上「发稿」这个别名 | 搜「发稿」能找到发布页 |
| 文章的保存或发布状态 | 根据记录设置 `done` 或 `warning` | 打开发布页时，草稿仍是草稿 |

## 可复制给项目助手的任务说明

把任务、分支和搜索词换成项目里的例子，再改好文件名。

```text
在这个 React 项目里，作者写完文章后怎么发布？从编辑器开始，
查出每一步的页面、路由和权限检查，列出对应的源码文件。
找不到对应页面的步骤先不画，单独列出来让我核对。

把可以打开的页面画成一张 HelpfulFlow 流程图，保存为 article.flow.json。
用 DSL v1，给每一步起一个稳定的 ID，名称沿用页面上的说法。
如果能直接发布，也能送审，就把这两条路画出来。
给「发布文章」加上搜索别名「发稿」。用虚构的文章做示例。
点步骤打开对应页面，发布操作仍在原来的表单里确认。
运行 npx --no-install helpful-flow check article.flow.json 并修复报错。

在标题旁加上 HelpfulFlow，引入 helpful-flow/styles.css。
沿用项目的路由、语言、样式和草稿提示。用当前路由设置 currentId。
用作者和只读账号各走一遍，再返回编辑器，看看草稿是否还在。
告诉我改了哪些文件、试过哪些操作、还有哪些页面需要核对。
```

## 按步骤 ID 查找页面

`compileFlow` 会检查文件格式和步骤之间的连线。至于 `publish` 该打开哪个页面，要看你的应用。下面的 `routes` 表只列出当前账号可以访问的页面。图里写着 `publish` 时，代码从表里取名称、说明、地址和搜索别名。在路由表里给 `publish` 加上 `keywords: ["发稿"]`，应用里就能搜到这个别名。路由表中没有的页面会从图里消失。

```tsx
import { HelpfulFlow, type FlowNode } from "helpful-flow";
import { compileFlow } from "helpful-flow/dsl";
import "helpful-flow/styles.css";

type Route = Pick<FlowNode, "label" | "description" | "href" | "keywords">;

export function buildGuide(input: unknown, routes: ReadonlyMap<string, Route>) {
  const graph = compileFlow(input);
  const nodes = graph.nodes.flatMap(({ id, hidden }) => {
    const route = routes.get(id);
    if (!route || hidden) return [];
    return [{ id, ...route }];
  });
  return { nodes, edges: graph.edges };
}

export function WritingGuide({ page, guide }: {
  page: string;
  guide: ReturnType<typeof buildGuide>;
}) {
  return <HelpfulFlow title="文章发布" {...guide} currentId={page} />;
}
```

如果收到 `FlowDslError`，按 `path` 找到出错的字段，修好前可以先用上一份可用的流程。切换账号或团队时重新加载路由表。每次打开页面或提交表单，服务端都要检查权限。

## 在应用里走一遍

1. 把文件导入[工作台](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html?lang=zh)，对照页面看看每条路是否走得通。回到应用，从编辑器出发，跳转再返回，看看草稿和筛选条件还在不在。
2. 换成只读账号，搜索「发稿」。如果路由表里没有发布页，搜索结果里也应该找不到这一步。
3. 用中文输入法选字，再用方向键选步骤，按回车打开，按 Esc 关闭。
4. 在手机上看看最长的步骤名能不能读全，再试试搜「发稿」。
5. 复制一份文件，改掉一个被引用的步骤 ID，看看命令行能不能指出断开的连线。更多例子见[接入现有应用](integration.md)。
