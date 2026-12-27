# HelpfulFlow 构建与发布

[HelpfulFlow](https://github.com/iWangJiaxiang/helpful-flow) 使用 MIT 许可，以 ESM 发布。开发源码用 Node 24 和 npm 11。安装后的库和 CLI 支持 Node 18.18 及以上版本。React 和 React DOM 用相同版本，支持 18.2 及以上的 18.x 和 19.x。

浏览器需要支持 ResizeObserver、`light-dark()`、`color-mix()`、`:has()`、容器查询和动态视口单位。

## 在本地构建和打包

```sh
npm ci
npm run release:check
npm audit
npm pack --dry-run
```

这几条命令用来做本地检查。要试装 CI 准备发布的包，从同一次 [HelpfulFlow CI](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/check.yml) 下载 `helpful-flow-npm` 和 `helpful-flow-github`，解压后分别安装里面的 tgz。

| 命令 | 生成什么、怎么检查 |
| --- | --- |
| `npm run build` | 清理 dist，TypeScript 生成 ESM 和声明，保留客户端入口的 use client。类型错误时不输出半成品 |
| `npm run check` | 构建库并重新生成采购示例，Biome 检查、全项目严格类型检查、CLI 验证三种源文件、严格 publint |
| `npm run build:studio` | 生成 studio-dist。使用相对资源路径，适合静态服务器，运行 `npm run preview` 查看 |
| `npm run demo` | 生成三份可离线使用的独立 HTML，内嵌第三方许可 |
| `npm run demo:codex -- --locale zh` | 为 Codex 创建一份中文[模拟仓库](local-agents.md)，并打印工作目录的路径。加 `--no-instructions` 可以略过 `AGENTS.md` |
| `npm run build:docs` | 重新生成演示，再从 Markdown 静态生成页面、目录和站内搜索索引 |
| `npm run build-storybook` | 输出 storybook-static 和供动态加载的示例文件。通过 HTTP 访问 |
| `npm run release:check` | 依次执行检查、工作台、文档站和离线演示、静态 Storybook 和预打包 |
| `npm pack` | prepack 再构建库，按 files 白名单打包。目录发布时 prepublishOnly 还会执行 check |

## 中英文 README

仓库的英文首页是 `README.md`，标题下方的[简体中文](https://github.com/iWangJiaxiang/helpful-flow/blob/master/README.zh-CN.md)指向 `README.zh-CN.md`。中文原文件同时生成[项目概览](https://helpful-flow.jiaxiang.wang/zh/overview/)。

npm 会自动打包根目录下的 `README.*`，所以直接运行 `npm pack` 会带上两个版本。为了让 npm 默认显示英文，CI 在临时目录里把中文版改名为 `GUIDE.zh-CN.md`，相对链接照常可用。

CI 会打开两个包，检查英文首页、中文指南和语言切换链接。发布后，它还会逐字节比较 npm 的 `latest` 首页和包里的英文原文。检查历史版本时，比较的是对应版本的归档。

## 发布前检查

1. 确认版本、锁文件与 [更新记录](../CHANGELOG.md) 一致。兼容修复用补丁版本，新增功能用次版本。0.x 有破坏性变更至少提升次版本并提供迁移说明。DSL 版本独立演进。
2. 对照 [需求](requirements.md) 检查 320、390、1024、1440 像素和短屏、深色、减少动态效果、键盘与输入法、禁用和草稿恢复。用一份配置在工作台和 CLI 各导出 TS 并比较。用不同角色的账号分别走一遍。
3. 查看 `npm ls --omit=dev`、`npm audit` 和 `npm pack --dry-run`。归档只包含库、样式、声明、CLI、Schema、虚构配置、选定文档和许可。检查版本库未包含凭据、生产数据、旧 dist 或下载归档。
4. 在空目录初始化应用并安装 tgz 和匹配版本的 React、React DOM。用 `npx --no-install helpful-flow --help` 检查可执行入口，导入根组件、/dsl、/remote、/schema.json 和 CSS。分别在 React 18.2 和 19 检查类型、SSR、交互和样式。弹层 SSR 只生成入口，内嵌图输出清单。
5. 仓库的 HelpfulFlow CI 工作流对 PR、main 和 master 的推送执行构建，保留同一份包和离线演示用于验收。消费端任务下载构建好的 tgz，在两个 React 版本运行 CLI、TypeScript 严格检查和 SSR。使用 `exactOptionalPropertyTypes` 核对当前步骤类型，检查 CSS 导入、内嵌节点和关闭状态的弹层标记。常规 CI 使用只读仓库权限，只检查和打包，发布演练由发布工作流执行。

## 通过 GitHub Actions 发布

推送到 `master` 会检查代码并更新文档站。要发布 npm 包，用 [Publish HelpfulFlow to npm](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/publish.yml)。GitHub Actions 为发布任务申请短期 OIDC 身份，npm 根据 Trusted Publisher 设置验证身份。仓库里无需配置 npm 访问令牌。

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
6. npm 校验通过后生成 [GitHub Release](https://github.com/iWangJiaxiang/helpful-flow/releases)，提供主包、静态文档压缩包、三份独立 HTML 以及 `SHA256SUMS`。将下载文件放在同一个目录，可用 `sha256sum -c SHA256SUMS` 校验。

### 校验失败时

npm 接收新版本后，通常还要等几分钟才能下载。CI 会在约 15 分钟内重试，逐字节比较下载的包和本次构建的包。若上传已成功，保留原标签和已发布的包，单独重跑失败的检查即可。也可以打开 [Verify HelpfulFlow on npm](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/verify-npm.yml)，填入原发布任务的数字 ID 重新检查。

首个 npm 正式版 `0.3.0` 由默认分支上的提交 `219d950` 发布。早期标签 `v0.3.0` 指向切换授权方式前的提交，保留作历史记录。

## 静态文档站

[文档首页](https://helpful-flow.jiaxiang.wang/)由 Markdown 静态生成。站内提供[在线工作台](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html)、[流程图演示](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html)和[采购入库演示](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html)，也可分别下载为独立 HTML。

站点为每篇文档生成 `/en/` 和 `/zh/` 路径。无语言前缀的旧链接保留英文静态正文，并自动选择匹配的翻译。`?lang=en`、`?lang=zh` 可指定本次语言，`?lang=auto` 可按浏览器首选语言打开。语言按钮会在浏览器允许的情况下记住偏好。新语言需在 `examples/languages.json` 登记，补齐导航、Markdown、界面词条和示例。搜索索引按语言独立构建。

1. 在仓库根目录运行 `npm run build:docs` 和 `npm run preview:docs`。新增文章时在 `website/pages.mjs` 注册分组和地址。生成器校验页面、资源和锚点，站内路径支持域名根目录和项目子目录。
2. 在 [Settings → Pages](https://github.com/iWangJiaxiang/helpful-flow/settings/pages) 中选择 **GitHub Actions** 作为发布来源。自定义域名由 Pages 设置管理，证书就绪后启用 **Enforce HTTPS**。
3. 推送到 `master` 时，[Deploy HelpfulFlow to GitHub Pages](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/pages.yml) 构建并上传 `docs-dist/`。只有部署任务拥有 Pages 写权限。需要重部署时在该工作流选择 `master` 手动运行。
4. 部署完成后检查首页、站内搜索、章节链接、工作台和演示。Pages 上提供由 Markdown 生成的网页、示例和静态资源。需要离线查看时，可以从 CI 下载 `helpful-flow-docs`。
