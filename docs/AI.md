# 让 AI 给现有产品补一张使用地图

## 先找到一件用户要完成的事

以内容工具为例。用户想从一个题目得到可发布的文章。入口可能散落在创作页、编辑器和发布记录里。先确认哪些界面真的可进入，哪些是后台任务，哪些需要不同角色。工作台示例只用虚构入口。

| 代码里的证据 | 图中怎么写 | 接入时核对 |
| --- | --- | --- |
| 路由和页面标题 | 写成动宾短语，如「编辑正文」 | 链接直达目标，刷新、返回和前进都能恢复当前标记 |
| 表单说明和空状态 | 一句话说明在那里能完成什么 | 用户能判断是否需要进入 |
| 业务选项和权限检查 | 写在分支标签或禁用原因里 | 不给无权限用户下发敏感入口 |
| 产品内已有的名词 | 添加 keywords，如「改写」「润色」 | 搜索命中正确步骤 |
| 真实的记录状态 | 确有证据时才使用 done 或 warning | 切换当前页不应自动标记为完成 |

## 可复制给项目助手的任务说明

```text
阅读当前项目的页面、路由、现有权限检查和草稿保护逻辑。
选一个用户最常遇到的完整任务，列出入口、前置条件、选择分支与可观察的结果。
每个入口附上项目中实际存在的路由或组件证据。无法确认的地址先省略，列出待核对项。
生成符合 HelpfulFlow DSL v1 的 .flow.json，优先用 4 到 7 个步骤。
步骤使用稳定 id、用户能读懂的 label 和一句说明。省略 paths 会顺序连接，
只有并列入口时写空数组，分支写明条件。多个可复用阶段用 modules，
各自维护内部路径，在顶层用完整 ID 显式连接。
不要生成脚本、HTML、CSS、权限表达式或执行提交动作的节点。
不复制密钥、个人数据或真实订单号。只用已经证实的站内路由。
运行 npx --no-install helpful-flow check <文件名> 校验，修复所有错误。
在现有标题行加入 HelpfulFlow，帮助页需要常驻说明时使用 InlineHelpfulFlow。
复用已有路由、语言和设计变量，绑定当前页面，验证返回、禁用和草稿保留。
给出改动清单、实际验证结果与仍需产品负责人确认的业务含义。
```

## 在信任边界处接入

配置校验只能证明结构、引用和部分链接形式正确。下面的应用将模型输出限制为已登记的入口。白名单由应用代码构造，路由、文案、状态和真实授权以宿主为准。需要人工审阅的分支语义应在发布配置前完成审核。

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

在加载边界捕获 `FlowDslError`，用错误码和字段位置排查。发布前保留一份已审核的静态配置作为回退。低信任内容不要直接传给远程组件，避免把模型给出的链接、文案或伪造状态展示为产品事实。切换用户或租户时重新取得授权数据，真实接口独立鉴权。

## 验收一条真实路径

1. 从中间页面打开，当前标记正确。选择分支、返回原页，筛选和草稿仍然存在。
2. 用普通用户、只读角色各走一次。隐藏步骤不出现在搜索、连线或关系说明中，禁用原因可见。
3. 用输入法选择候选字，确认不会意外跳转。用方向键移动、回车进入、Esc 关闭。
4. 试一条手机上的长文案和一处业务别名。对照实际页面检查每个分支条件。
5. 修改一个步骤 ID，确认校验能指出失效路径。恢复后再编译，并确认已安装的包可以渲染结果。
