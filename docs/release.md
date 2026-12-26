# HelpfulFlow 构建与发布

`helpful-flow` 对应 [iWangJiaxiang/helpful-flow](https://github.com/iWangJiaxiang/helpful-flow)。库是 ESM，MIT，React 与 React DOM 作为 peer 使用 18.2 以上的 18.x 或 19.x，两个包的主版本应一致。库和 CLI 的 Node 下限为 18.18，源码开发使用 Node 24 与 npm 11。推荐使用受支持的 Node LTS。浏览器需支持 ResizeObserver、light-dark、color-mix、:has、容器查询和动态视口单位。

## 从源码得到可验收的包

```sh
npm ci
npm run release:check
npm audit
npm pack
npm publish ./helpful-flow-0.3.0.tgz --access public --dry-run
```

最后两步针对同一份归档。以上操作不会公开发布。按实际版本调整文件名。构建流程如下。

| 命令 | 产物与判断依据 |
| --- | --- |
| `npm run build` | 清理 dist，TypeScript 生成 ESM 和声明，保留客户端入口的 use client。类型错误时不输出半成品 |
| `npm run check` | 构建库并重新生成采购示例，Biome 检查、全项目严格类型检查、CLI 验证三种源文件、严格 publint |
| `npm run build:studio` | 生成 studio-dist。使用相对资源路径，适合静态服务器，运行 `npm run preview` 查看 |
| `npm run demo` | 生成两份可离线使用的独立 HTML，内嵌第三方许可 |
| `npm run build:docs` | 重新生成演示，再从 Markdown 静态生成页面、目录和站内搜索索引 |
| `npm run build-storybook` | 输出 storybook-static 和供动态加载的示例文件。通过 HTTP 访问 |
| `npm run release:check` | 依次执行检查、工作台、文档站和离线演示、静态 Storybook 和预打包 |
| `npm pack` | prepack 再构建库，按 files 白名单打包。目录发布时 prepublishOnly 还会执行 check |

## 发布前检查

1. 确认版本、锁文件与 [更新记录](../CHANGELOG.md) 一致。兼容修复用补丁版本，新增功能用次版本。0.x 有破坏性变更至少提升次版本并提供迁移说明。DSL 版本独立演进。
2. 对照 [需求](requirements.md) 检查 320、390、1024、1440 像素和短屏、深色、减少动态效果、键盘与输入法、禁用和草稿恢复。用一份配置在工作台和 CLI 各导出 TS 并比较。使用应用的真实授权方式验证角色差异。
3. 查看 `npm ls --omit=dev`、`npm audit` 和 `npm pack --dry-run`。归档只包含库、样式、声明、CLI、Schema、虚构配置、选定文档和许可。检查版本库未包含凭据、生产数据、旧 dist 或下载归档。
4. 在空目录初始化应用并安装 tgz 和匹配版本的 React、React DOM。用 `npx --no-install helpful-flow --help` 检查可执行入口，导入根组件、/dsl、/remote、/schema.json 和 CSS。分别在 React 18.2 和 19 检查类型、SSR、交互和样式。弹层 SSR 只生成入口，内嵌图输出清单。
5. 仓库的 HelpfulFlow CI 工作流对 PR、main 和 master 的推送执行构建，保留同一份包和离线演示用于验收。消费端任务下载构建好的 tgz，在两个 React 版本运行 CLI、TypeScript 严格检查和 SSR。使用 `exactOptionalPropertyTypes` 核对当前步骤类型，检查 CSS 导入、内嵌节点和关闭状态的弹层标记。工作流只执行发布演练，使用只读仓库权限。

## 通过 GitHub Actions 发布

npm 发布只在 `.github/workflows/publish.yml` 中执行。日常提交、拉取请求和本地命令负责检查。正式发版使用已合入默认分支的提交，推送与包版本一致的稳定版标签，如 `v0.3.0`。标签一旦推送即触发公开发版。

1. 确认工作区干净、常规 CI 全绿，核对更新记录、包名和版本。首发前先按下文完成 npm 授权。
2. 为默认分支上已经通过审核的提交创建 `v主版本.次版本.修订号` 标签，只推送这个标签。工作流会核对默认分支历史、标签和清单，拒绝分支引用及不匹配的版本。
3. 发布任务复用 `check.yml`。它先生成文档站、离线演示和 tgz，在独立 React 18.2 和 19 项目中安装验证同一份 tgz。发布任务下载并核对这份归档，全程不重新构建。
4. 查看 Actions 的 **Publish HelpfulFlow to npm** 运行结果。发布后会比对 npm 返回的 SHA-512 完整性摘要。若只在校验时失败，先查询 `npm view helpful-flow@0.3.0 dist.integrity`。已发布的版本无法覆盖。
5. 若凭据缺失导致首发失败，修正授权并重新运行失败的任务。也可在 Actions 手动选择原标签运行，无需移动标签。

### 首次授权

新包还没有 npm 包设置页。维护者在 npm 创建短期 Granular Access Token，允许发布、启用 Bypass 2FA，使用创建该包所需的最小权限。将令牌保存到仓库的 Actions Secret `NPM_TOKEN`，不要写进项目文件。只有实际发布步骤使用该 Secret。

### 后续授权

首发成功后在 npm 撤销首发令牌并删除对应的 GitHub Secret。为下次发布在 npm 包设置中添加 [Trusted Publisher](https://docs.npmjs.com/trusted-publishers/)，选择 GitHub Actions。用户填写 `iWangJiaxiang`，仓库填写 `helpful-flow`，工作流文件名为 `publish.yml`，环境名留空，允许直接发布。新绑定需在 npm 指定的有效期内完成首次发布，适合在下次发版前设置。私有仓库不启用公开来源证明。

## 静态文档站

在仓库根目录运行 `npm run build:docs`，然后用 `npm run preview:docs` 验收。部署时上传 `docs-dist/` 的内容，服务器应支持目录下的 `index.html`。工作台与业务演示可直接在线使用，也可单独下载。正文来自 Markdown，站点不依赖运行时 Markdown 服务。

修改正文后重新构建。新增文章需在 `website/pages.mjs` 注册分组和地址。生成器会检查站内链接，缺少页面、资源或锚点时构建失败。CI 中的 `helpful-flow-docs` 归档可直接交给静态托管服务。
