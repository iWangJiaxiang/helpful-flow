# HelpfulFlow 构建与发布

`helpful-flow` 对应 [iWangJiaxiang/helpful-flow](https://github.com/iWangJiaxiang/helpful-flow)。库是 ESM，MIT，React 与 React DOM 作为 peer 使用 18.2 以上的 18.x 或 19.x，两个包的主版本应一致。库和 CLI 的 Node 下限为 18.18，源码开发使用 Node 24 与 npm 11。推荐使用受支持的 Node LTS。浏览器需支持 ResizeObserver、light-dark、color-mix、:has、容器查询和动态视口单位。

## 从源码得到可验收的包

```sh
npm ci
npm run release:check
npm audit
npm pack --dry-run
```

以上命令只在本地检查。验收正式归档时，从 [HelpfulFlow CI](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/check.yml) 下载同次构建的 `helpful-flow-npm` 和 `helpful-flow-github`，解压后分别安装其中的 tgz。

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

## 中英文 README

仓库的英文首页是 `README.md`，标题下方的[简体中文](https://github.com/iWangJiaxiang/helpful-flow/blob/master/README.zh-CN.md)指向 `README.zh-CN.md`。中文原文件同时生成[项目概览](https://helpful-flow.jiaxiang.wang/overview/)。

npm 会自动收录根目录的 `README.*`。本地直接运行 `npm pack` 会得到两份候选文件。CI 只在临时打包目录内将中文版改名为 `GUIDE.zh-CN.md`，保留原有相对链接。两个包都要通过英文首页唯一性、中英文内容和切换链接检查。发布后，CI 还会将 npm 的 `latest` 首页与归档中的英文原文逐字节比较。核验历史版本时只比较对应版本的归档。

## 发布前检查

1. 确认版本、锁文件与 [更新记录](../CHANGELOG.md) 一致。兼容修复用补丁版本，新增功能用次版本。0.x 有破坏性变更至少提升次版本并提供迁移说明。DSL 版本独立演进。
2. 对照 [需求](requirements.md) 检查 320、390、1024、1440 像素和短屏、深色、减少动态效果、键盘与输入法、禁用和草稿恢复。用一份配置在工作台和 CLI 各导出 TS 并比较。使用应用的真实授权方式验证角色差异。
3. 查看 `npm ls --omit=dev`、`npm audit` 和 `npm pack --dry-run`。归档只包含库、样式、声明、CLI、Schema、虚构配置、选定文档和许可。检查版本库未包含凭据、生产数据、旧 dist 或下载归档。
4. 在空目录初始化应用并安装 tgz 和匹配版本的 React、React DOM。用 `npx --no-install helpful-flow --help` 检查可执行入口，导入根组件、/dsl、/remote、/schema.json 和 CSS。分别在 React 18.2 和 19 检查类型、SSR、交互和样式。弹层 SSR 只生成入口，内嵌图输出清单。
5. 仓库的 HelpfulFlow CI 工作流对 PR、main 和 master 的推送执行构建，保留同一份包和离线演示用于验收。消费端任务下载构建好的 tgz，在两个 React 版本运行 CLI、TypeScript 严格检查和 SSR。使用 `exactOptionalPropertyTypes` 核对当前步骤类型，检查 CSS 导入、内嵌节点和关闭状态的弹层标记。常规 CI 使用只读仓库权限，只检查和打包，发布演练由发布工作流执行。

## 通过 GitHub Actions 发布

正式发布只走 [Publish HelpfulFlow to npm](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/publish.yml)。GitHub 托管的发布任务申请短期 OIDC 身份，npm 按 Trusted Publisher 配置核验。仓库不需要 npm 访问令牌。推送到 `master` 会更新网站并运行检查，不会发布 npm 包。

### 一次性绑定 npm Trusted Publisher

维护者先在 npm 完成包名登记，确认有 `helpful-flow` 的写权限并开启双重认证。npm 要求[目标包已存在](https://docs.npmjs.com/cli/v12/commands/npm-trust/#prerequisites)。在包的 **Settings → Trusted publishing** 中选择 **GitHub Actions**，按下表填写。详见 [npm 官方说明](https://docs.npmjs.com/trusted-publishers/)。

| npm 设置 | 填写内容 |
| --- | --- |
| Organization or user | `iWangJiaxiang`，保留大小写 |
| Repository | `helpful-flow` |
| Workflow filename | `publish.yml`，只填文件名 |
| Environment name | 留空。网站的 `github-pages` 环境只用于部署网站 |
| Allowed actions | 允许 `npm publish` 直接发布，无需额外管理 dist-tags 的权限 |

新绑定需在两天内首次成功发布。超时请按 npm 指引重新绑定。建议在包的发布权限设置中同时禁止使用传统访问令牌发布。保留 `package.json` 中与源仓库完全一致的 `repository.url`，公开仓库的公开包由 npm 自动生成来源证明。

### 演练与正式发布

1. 核对包版本、锁文件和更新记录。每个稳定版本在 `CHANGELOG.md` 中使用形如 `## 0.3.2` 的二级标题。GitHub Release 直接读取这一节。
2. 将提交合入 `master`，确认常规 CI 通过。在 [发布工作流](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/publish.yml) 选择 **Run workflow**，分支选 `master`，填写不带 `v` 的版本号。保持 **Publish to npm** 未勾选即可演练，演练不上传包。
3. 完整发版时，为已合入默认分支的目标提交推送新的稳定版标签，如 `v0.3.2`。工作流会核对标签、提交历史和包版本。标签触发 npm、GitHub Packages 和 GitHub Release。手动勾选发布仅更新两个包仓库，同一版本只选一种触发方式。
4. `check.yml` 从同一份构建产物生成 npm 包和带作用域的 GitHub 包，在独立的 React 18.2 和 19 项目中分别安装两份归档，检查 TypeScript、SSR、CSS 和 CLI。发布任务不再编译源代码。
5. npm 主包为 `helpful-flow`，只通过 Trusted Publishing 上传。GitHub Packages 使用 `@iwangjiaxiang/helpful-flow`，由单独任务使用 GitHub 临时颁发的 `GITHUB_TOKEN` 上传并回读。GitHub 包有独立的可见性设置，安装须有相应的读取权限。
6. npm 校验通过后生成 [GitHub Release](https://github.com/iWangJiaxiang/helpful-flow/releases)，提供主包、静态文档压缩包、工作台和业务演示 HTML 以及 `SHA256SUMS`。将下载文件放在同一个目录，可用 `sha256sum -c SHA256SUMS` 校验。

### 校验失败时

npm 接收版本后，公开元数据和下载地址可能需要几分钟才能就绪。只读校验最多等待约 15 分钟，逐字节比较公开归档与原始构建产物。超时可重跑失败的校验任务，也可在 [Verify HelpfulFlow on npm](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/verify-npm.yml) 填入原发布运行的数字 ID 独立核验。若发布步骤已经成功，切勿重复上传或移动旧标签。

首个 npm 正式版 `0.3.0` 由默认分支上的提交 `219d950` 发布。早期标签 `v0.3.0` 指向切换授权方式前的提交，保留作历史记录。

## 静态文档站

[文档首页](https://helpful-flow.jiaxiang.wang/)由 Markdown 静态生成。站内提供[在线工作台](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html)和[业务演示](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html)，也可分别下载为独立 HTML。站点不依赖后端渲染。

站点为每篇文档生成 `/en/` 和 `/zh/` 路径。无语言前缀的旧链接保留英文静态正文，并自动选择匹配的翻译。`?lang=en`、`?lang=zh` 可指定本次语言，`?lang=auto` 可按浏览器首选语言打开。语言按钮会在浏览器允许的情况下记住偏好。新语言需在 `examples/languages.json` 登记，补齐导航、Markdown、界面词条和示例。搜索索引按语言独立构建。

1. 在仓库根目录运行 `npm run build:docs` 和 `npm run preview:docs`。新增文章时在 `website/pages.mjs` 注册分组和地址。生成器校验页面、资源和锚点，站内路径支持域名根目录和项目子目录。
2. 在 [Settings → Pages](https://github.com/iWangJiaxiang/helpful-flow/settings/pages) 中选择 **GitHub Actions** 作为发布来源。自定义域名由 Pages 设置管理，证书就绪后启用 **Enforce HTTPS**。
3. 推送到 `master` 时，[Deploy HelpfulFlow to GitHub Pages](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/pages.yml) 构建并上传 `docs-dist/`。只有部署任务拥有 Pages 写权限。需要重部署时在该工作流选择 `master` 手动运行。
4. 部署完成后核对首页、站内搜索、深层链接、工作台和业务演示。常规 CI 还会保存 `helpful-flow-docs` 归档用于离线验收。站点只包含静态页面、示例和必要资源，不包含 PDF、打印版手册或 npm 安装包。
