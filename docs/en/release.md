# Build and release HelpfulFlow

[HelpfulFlow](https://github.com/iWangJiaxiang/helpful-flow) ships ESM under MIT. Use matching React and React DOM 18.2+ within 18.x or 19.x. The library and CLI require Node 18.18 or newer. Develop with Node 24 and npm 11. Browser features include ResizeObserver, light-dark, color-mix, :has, container queries and dynamic viewport units.

## Build a candidate

```sh
npm ci
npm run release:check
npm audit
```

| Command | What it produces |
| --- | --- |
| `npm run build` | Clean ESM and TypeScript declarations in dist, retaining client directives |
| `npm run check` | Rebuilt example, lint, strict types, CLI validation and strict publint |
| `npm run build:studio` | Studio in studio-dist with relative assets. Inspect with `npm run preview` |
| `npm run demo` | Three self-contained HTML files with bundled notices |
| `npm run demo:codex -- --locale en` | A fresh English [sample warehouse](local-agents.md) for Codex. The command prints the workspace path. Add `--no-instructions` to omit `AGENTS.md`. |
| `npm run build:docs` | Standalone demos and localized static pages with search indexes |
| `npm run build-storybook` | Static Storybook and example fixtures |
| `npm run release:check` | All checks, Studio, documentation, Storybook and a pack rehearsal |
| `npm pack` | Local archive rebuilt by prepack. Download the final pair from [CI](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/check.yml) |

## English and Chinese READMEs

The repository uses `README.md` and `README.zh-CN.md`. npm automatically includes root README variants. CI renames the Chinese copy to `GUIDE.zh-CN.md` inside staging, checks both files and verifies the English README against registry metadata for the latest release. The [Chinese source](https://github.com/iWangJiaxiang/helpful-flow/blob/master/README.zh-CN.md) remains linked from the English heading.

## Preflight

1. Check the manifest, lockfile and [changelog](changelog.md). Version the DSL independently.
2. Review [requirements](requirements.md), draft recovery, all branches, mobile widths, themes, reduced motion and keyboard support.
3. Check `npm ls --omit=dev`, `npm audit` and the archive contents. Include styles, declarations, schema, CLI, selected documentation, safe examples and licenses.
4. Install each archive from the same CI run in a separate project with React 18.2 and 19. Check SSR, strict TypeScript, CSS imports, remote and DSL subpaths, schema and the CLI.

## Release with GitHub Actions

Pushing to `master` runs checks and updates the website. To publish to npm, use [publish.yml](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/publish.yml). GitHub Actions supplies a short-lived OIDC identity, so the repository needs no npm access token.

### Trusted Publisher setup

In the existing package settings on npm, configure GitHub Actions with the case-sensitive owner `iWangJiaxiang`, repository `helpful-flow` and workflow filename `publish.yml`. Leave environment blank. Allow package publishing. See [npm Trusted Publishers](https://docs.npmjs.com/trusted-publishers/).

### Rehearse and release

Wait for master checks. For a rehearsal, run the publish workflow on master with the manifest version and publishing unchecked. For a full release, push a new stable tag such as `v0.3.2` pointing at the verified default branch commit. The workflow matches the version, tests both archives and reads release notes under the corresponding version heading. The manual publish option only updates the registries. Use a single trigger for each version.

The main package is `helpful-flow`. GitHub Packages uses `@iwangjiaxiang/helpful-flow` and a temporary GitHub token. Installation requires package read access. After npm verification, the [release](https://github.com/iWangJiaxiang/helpful-flow/releases) includes the npm archive, docs ZIP, all three HTML demos and `SHA256SUMS`. Run `sha256sum -c SHA256SUMS` beside the downloads.

### If verification fails

It can take a few minutes for npm to serve a new version. The verification job retries for about 15 minutes. If the upload succeeded, leave the package and tag in place. Rerun the failed check or enter the original run ID in [Verify HelpfulFlow on npm](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/verify-npm.yml).

## Static documentation

Run `npm run build:docs` and `npm run preview:docs`. Register paired Markdown files in `website/pages.mjs`. The build checks links and anchors. The language-neutral [home](https://helpful-flow.jiaxiang.wang/) detects your browser language. Use the language control to remember a preference. Explicit language paths and `?lang=en` or `?lang=zh` override the preference. The fallback is English.

[pages.yml](https://github.com/iWangJiaxiang/helpful-flow/actions/workflows/pages.yml) deploys docs-dist on pushes to master. Set GitHub Pages to GitHub Actions and manage the domain and HTTPS in repository settings. Check the homepage, deep links, local search, [Studio](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Studio.html), [workflow demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow.html) and [receiving demo](https://helpful-flow.jiaxiang.wang/preview/HelpfulFlow-Agent.html) after deployment. For offline use, download the `helpful-flow-docs` archive from CI.
