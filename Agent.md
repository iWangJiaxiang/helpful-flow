# HelpfulFlow 协作指南

## 先理解用户在做什么

从用户会问的一句话开始，比如「货到了，去哪儿登记？」在项目里找出收货页、它的上一步和常用叫法。第一次使用的人可以顺着箭头走，熟悉流程的人可以直接搜「验收」。从页面标题出发，两步就能到目标页，先开图，再选步骤。有说明就写在步骤下方，省去额外的详情页和二次确认。帮助页可以用内嵌图。查看流程时要保留用户填过的内容和滚动位置。

先读[需求](docs/requirements.md)、[使用说明](docs/guide.md)和[设计依据](docs/design.md)。给已有应用画图时，对照页面和路由，核对权限和进度从哪里来。示例使用虚构数据。项目署名为 Jiaxiang Wang 王嘉祥，采用 MIT 许可。保留依赖各自的许可。

## 名称与入口

品牌为 HelpfulFlow，npm 包和 CLI 均为 `helpful-flow`。标题旁用 `HelpfulFlow`，常驻区域用 `InlineHelpfulFlow`，按需请求配置用 `helpful-flow/remote` 的 `RemoteHelpfulFlow`。在 HelpfulFlow Studio 生成的代码只引用公开包路径。CSS 选择器使用 `data-helpful-flow`，自定义属性使用 `--helpful-flow-` 前缀。旧版项目参考[迁移表](CHANGELOG.md#迁移到-helpfulflow)。

## 修改前找对位置

- 组件入口在 `src/index.ts`。弹层沿用 Radix Dialog 的 Portal、焦点管理与关闭行为。弹层和内嵌图复用同一套搜索、节点、关系、布局、键盘和激活逻辑。内嵌图不抢焦点，保留页面滚动位置。搜索无可用结果时，回车也不能提交外层表单。
- `src/model.ts` 先连线，再移除隐藏步骤及其连线。省略 edges 是顺序图，空数组是独立入口。禁用节点展示原因并跳过激活。`currentId` 由页面传入，键盘高亮和完成状态彼此独立。
- `src/layout.ts` 用 Dagre 排列，`src/FlowCanvas.tsx` 测量真实内容。窄屏先纵排，再退回带前序信息的清单。条件、状态和方向必须能被读屏器理解，不能只用颜色表达。
- `src/types.ts` 和 `src/styles.ts` 管理公开属性与部位。只在组件根及其子树应用样式，保持触发器、遮罩和面板的主题一致。增加词条同时更新中英文。UI 框架、图标库和路由器由应用选择。
- `src/dsl.ts` 是工作台、远程加载与 CLI 共用的检查器。配置只含数据。修改协议时同步 Schema、错误路径、[DSL 说明](docs/DSL.md)、样例和导出结果。保持 v1 和已有扁平步骤兼容。`/dsl` 不加载 React、DOM 或 Node 文件系统。
- `src/agent.ts` 提供[本地助手查询](docs/local-agents.md)。工具名由应用提供。浏览器里的采购入库演示和独立的 Codex 工作区共用同一份采购流程。
- 应用决定跳到哪一页、谁有权限、怎么提交、什么时候提醒保存草稿，以及哪一步已经完成。对 AI 或接口提供的流程，先检查格式，再按 ID 查应用里的路由表。预览时留在工作台。服务端检查每次请求的权限。

## 开发与交付

使用 Node 24 和 npm 11。运行 `npm ci` 后，用 `npm run dev` 开发工作台，`npm run storybook` 查看组件。优先复用已有代码，变量名写清用途，分支保持简单。只在需要时增加封装和测试。改动写在源文件里，再重新构建 dist、网站和示例。

文档正文由 Markdown 维护，站点生成器和界面在 `website/`。用 `npm run build:docs` 同步生成文档和三份离线 HTML，`npm run preview:docs` 查看产物。新增文档时同步维护英文与中文 Markdown、导航和搜索索引。站点、演示和工作台共用 `examples/language.ts` 识别语言，缺少翻译时显示英文。保留手动切换和原有深层链接，切换语言时不能损坏用户草稿。`master` 推送后由 `pages.yml` 将 `docs-dist/` 部署到 GitHub Pages。保留工作台和业务演示，不上传 PDF 或打印版文档。

1. 修改公开行为时更新 [API](docs/API.md)、示例和变更记录。流程或主题的例子要能导入、编辑、预览、导出，再由同一套编译器读回源文件。
2. 执行 `npm run check`。界面变更用 320、390、1024、1440 像素检查分支、长文本、深色和键盘路径，核对搜索、禁用、取消和焦点恢复。
3. 发行前执行 `npm run release:check`，并将实际 tgz 安装进独立应用，验证组件、CSS、声明、CLI、Schema 和远程路径。检查同名模块更新、长标题和 TypeScript 的 exactOptionalPropertyTypes。详见 [发布清单](docs/release.md)。npm 仅由 GitHub Actions 的 `publish.yml` 通过 Trusted Publishing（OIDC）发布。不要配置 npm 访问令牌、在本地发布或移动已有发布标签。推送稳定版标签时，同一条 CI 会用 GitHub 自带的短期身份发布 GitHub Packages 和 Release。保持英文首页和简体中文入口。CI 在两个发布包中将 `README.zh-CN.md` 改名为 `GUIDE.zh-CN.md`，确保 npm 只识别英文 `README.md`。核对更新记录，以及两个包名下的 CLI 和类型导入。
