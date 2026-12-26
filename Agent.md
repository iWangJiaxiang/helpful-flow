# HelpfulFlow 协作指南

## 先理解用户在做什么

在 AI 生成的应用里，用户常常知道目的，却不知道功能分布在哪里。给一个具体任务画一张小图，标出「我在哪」「下一步有哪些选择」「选择后会去哪里」。首次用户读图，熟练用户用别名搜索并回车。标题旁的入口保持「打开 → 选择」两步完成。需要常驻说明时使用内嵌图。不要给每次选择增加详情页或二次确认，也不要重置宿主的表单和滚动位置。

先读 [需求](docs/requirements.md)、[使用说明](docs/guide.md) 和 [设计依据](docs/design.md)。接入已有产品时，先核对真实路由、权限和状态来源，再写步骤。示例只用虚构数据。项目署名为 Jiaxiang Wang 王嘉祥，按 MIT 许可分发。保留依赖自身的许可。

## 名称与入口

品牌为 HelpfulFlow，npm 包和 CLI 均为 `helpful-flow`。标题旁用 `HelpfulFlow`，常驻区域用 `InlineHelpfulFlow`，按需请求配置用 `helpful-flow/remote` 的 `RemoteHelpfulFlow`。在 HelpfulFlow Studio 生成的代码只引用公开包路径。CSS 选择器使用 `data-helpful-flow`，自定义属性使用 `--helpful-flow-` 前缀。旧版项目参考[迁移表](CHANGELOG.md#迁移到-helpfulflow)。

## 修改前找对位置

- 组件入口在 `src/index.ts`。弹层沿用 Radix Dialog 的 Portal、焦点管理与关闭行为。弹层和内嵌图复用同一套搜索、节点、关系、布局、键盘和激活逻辑。内嵌图不抢焦点，不滚动宿主页面。搜索无可用结果时，回车也不能提交宿主表单。
- `src/model.ts` 先建边再移除隐藏端点。省略 edges 是顺序图，空数组是独立入口。禁用节点展示原因并跳过激活。currentId 来自宿主，键盘高亮和完成状态彼此独立。
- `src/layout.ts` 用 Dagre 排列，`src/FlowCanvas.tsx` 测量真实内容。窄屏先纵排，再退回带前序信息的清单。条件、状态和方向必须能被读屏器理解，不能只用颜色表达。
- `src/types.ts` 和 `src/styles.ts` 管理公开属性与部位。只在组件根及其子树应用样式，保持触发器、遮罩和面板的主题一致。增加词条同时更新中英文。避免新增必须由业务安装的 UI、图标或路由依赖。
- `src/dsl.ts` 是工作台、远程加载与 CLI 共用的语义检查入口。配置只含数据。修改协议时同步 Schema、错误路径、[DSL 说明](docs/DSL.md)、样例和导出结果。保持 v1 和已有扁平步骤兼容。`/dsl` 不加载 React、DOM 或 Node 文件系统。
- 入口地址、授权、业务执行、未保存拦截和真实进度由宿主负责。AI 和接口内容先校验，再用本地许可表映射 ID。预览不跟随文件里的链接。隐藏字段无法替代服务端鉴权。

## 开发与交付

使用 Node 24 和 npm 11。运行 `npm ci` 后用 `npm run dev` 开发工作台，`npm run storybook` 检查组件。复用原有实现，用能解释业务的变量名和清晰分支。避免不必要的间接层和测试脚手架。不要手改 dist、静态站点或生成的示例。

文档正文由 Markdown 维护，站点生成器和界面在 `website/`。用 `npm run build:docs` 同步生成文档与两份离线演示，`npm run preview:docs` 查看产物。新增文档时同步维护英文与中文 Markdown、导航和搜索索引。站点、演示和工作台共用 `examples/language.ts` 识别语言，缺少翻译时显示英文。保留手动切换和原有深层链接，切换语言时不能损坏用户草稿。`master` 推送后由 `pages.yml` 将 `docs-dist/` 部署到 GitHub Pages。保留工作台和业务演示，不上传 PDF 或打印版文档。

1. 修改公开行为时更新 [API](docs/API.md)、示例和变更记录。流程或主题的例子要能导入、编辑、试走、导出，再由同一套编译器读回源文件。
2. 执行 `npm run check`。界面变更用 320、390、1024、1440 像素检查分支、长文本、深色和键盘路径，核对搜索、禁用、取消和焦点恢复。
3. 发行前执行 `npm run release:check`，并将实际 tgz 安装进独立应用，验证组件、CSS、声明、CLI、Schema 和远程路径。检查同名模块更新、长标题和 TypeScript 的 exactOptionalPropertyTypes。详见 [发布清单](docs/release.md)。npm 仅由 GitHub Actions 的 `publish.yml` 通过 Trusted Publishing（OIDC）发布。不要配置 npm 访问令牌、在本地发布或移动已有发布标签。推送稳定版标签时，同一条 CI 会用 GitHub 自带的短期身份发布 GitHub Packages 和 Release。保持英文首页和简体中文入口。CI 在两个发布包中将 `README.zh-CN.md` 改名为 `GUIDE.zh-CN.md`，确保 npm 只识别英文 `README.md`。核对更新记录，以及两个包名下的 CLI 和类型导入。
