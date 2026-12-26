import {
  Check,
  Clipboard,
  CodeXml,
  Download,
  Expand,
  Eye,
  Languages,
  List,
  Menu,
  Moon,
  MousePointerClick,
  PanelsTopLeft,
  RotateCcw,
  Search,
  Sun,
  X,
} from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { navigation, pages } from "./pages.mjs";

export function icon(component, size = 17) {
  return renderToStaticMarkup(
    createElement(component, { size, strokeWidth: 1.8, "aria-hidden": true }),
  );
}

export function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function codeSample(language, html) {
  const install = html === "npm install helpful-flow";
  const managers = ["npm", "pnpm", "yarn", "bun"];
  const label = install
    ? managers
        .map(
          (manager) =>
            `<button data-manager="${manager}" aria-pressed="${manager === "npm"}">${manager}</button>`,
        )
        .join("")
    : `<span>${escapeHtml(language || "text")}</span>`;
  return `<div class="snippet">
    <div class="snippet-bar">${label}<button class="copy icon-button" aria-label="复制代码" title="复制代码">${icon(Clipboard, 16)}${icon(Check, 16)}</button></div>
    <pre tabindex="0"><code>${html}</code></pre>
  </div>`;
}

export function playground(code) {
  return `<section class="example" aria-label="交互流程示例">
    <div class="example-bar">
      <button aria-pressed="true" data-view="demo">${icon(Eye)}效果预览</button>
      <button aria-pressed="false" data-view="source">${icon(CodeXml)}示例代码</button>
      <button class="icon-button" data-reset aria-label="重置流程" title="重置流程">${icon(RotateCcw, 16)}</button>
      <button class="icon-button" data-expand aria-label="放大示例" title="放大示例">${icon(Expand, 16)}</button>
    </div>
    <div data-pane="demo">
      <div id="flow-example"><p>生成初稿后可选择手动编辑或 AI 润色，确认后发布文章。</p></div>
      <div class="example-caption">${icon(MousePointerClick, 16)}<span>点击节点，试走流程</span><a href="./preview/HelpfulFlow-Studio.html">${icon(PanelsTopLeft, 16)}在工作台打开</a></div>
    </div>
    <div data-pane="source" hidden>${code}</div>
  </section><dialog id="expanded" aria-label="放大示例"></dialog>`;
}

function sidebar(root, page) {
  return navigation
    .map(
      (group) => `<div class="nav-group">
    <h2>${group.title}</h2>
    ${group.pages.map((item) => `<a href="${root}${item.path}" ${item.path === page.path ? 'aria-current="page"' : ""}>${icon(item.icon)}${item.label}</a>`).join("")}
  </div>`,
    )
    .join("");
}

function pager(root, page) {
  const index = pages.indexOf(page);
  const previous = pages[index - 1];
  const next = pages[index + 1];
  return `<nav class="pager" aria-label="文章导航">
    ${previous ? `<a href="${root}${previous.path}"><span>上一篇</span>${previous.label}</a>` : ""}
    ${next ? `<a class="next" href="${root}${next.path}"><span>下一篇</span>${next.label}</a>` : ""}
  </nav>`;
}

export function renderPage({ page, root, content, toc, description, version }) {
  const home = page.path === "";
  const studio = `${root}preview/HelpfulFlow-Studio.html`;
  const demo = `${root}preview/HelpfulFlow.html${page.path === "en/" ? "?lang=en" : ""}`;
  const title = `${page.label} · HelpfulFlow`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="color-scheme" content="light dark">
  <title>${title}</title>
  <link rel="icon" href="${root}assets/helpful-flow.svg">
  <script>try { document.documentElement.dataset.theme = localStorage.getItem("helpful-flow-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") } catch {}</script>
  ${home ? `<link rel="stylesheet" href="${root}assets/playground.css">` : ""}
  <link rel="stylesheet" href="${root}assets/docs.css">
  <script src="${root}assets/client.js" defer></script>
  ${home ? `<script src="${root}assets/playground.js" defer></script>` : ""}
</head>
<body data-root="${root}">
  <a href="#content" class="skip">跳到正文</a>
  <header class="topbar">
    <div class="topbar-inner">
      <button class="icon-button mobile-nav" aria-label="文档导航" aria-expanded="false" aria-controls="navigation">${icon(Menu, 21)}</button>
      <a class="brand" href="${root}"><img src="${root}assets/helpful-flow.svg" width="27" height="27" alt="">HelpfulFlow</a>
      <a class="version" href="${root}changelog/">v${version}</a>
      <nav aria-label="主导航">
        <a href="${root}" aria-current="true">文档</a>
        <a href="${studio}">工作台</a>
        <a href="${demo}">业务演示</a>
      </nav>
      <button class="find" aria-label="搜索文档">${icon(Search)}<span>搜索文档</span><kbd>⌘ K</kbd></button>
      <a class="icon-button language" href="${root}${page.path === "en/" ? "" : "en/"}" title="English / 中文" aria-label="English / 中文">${icon(Languages, 19)}</a>
      <button class="icon-button theme" title="切换明暗主题" aria-label="切换明暗主题">${icon(Moon, 19)}${icon(Sun, 19)}</button>
    </div>
  </header>
  <div class="layout">
    <div class="scrim" hidden></div>
    <nav id="navigation" aria-label="文档导航">
      <div class="nav-group small-links"><a href="${studio}">${icon(PanelsTopLeft)}工作台</a><a href="${demo}">${icon(Eye)}业务演示</a></div>
      ${sidebar(root, page)}
      <div class="nav-group small-links">
        <h2>离线使用</h2>
        <a href="${studio}" download="HelpfulFlow-Studio.html">${icon(Download)}工作台 HTML</a>
        <a href="${demo}" download="HelpfulFlow.html">${icon(Download)}业务演示 HTML</a>
      </div>
    </nav>
    <main id="content" tabindex="-1">
      <div class="crumbs"><span>${page.group}</span><span aria-hidden="true">/</span>${page.label}</div>
      <article lang="${page.path === "en/" ? "en" : "zh-CN"}">${content}</article>
      ${pager(root, page)}
      <footer>© 2026 Jiaxiang Wang 王嘉祥 · <a href="${root}license/">MIT License</a></footer>
    </main>
    <aside aria-label="本页目录">
      ${toc.length ? `<h2>${icon(List, 16)}本页目录</h2><nav>${toc.map((item) => `<a href="#${item.id}">${escapeHtml(item.title)}</a>`).join("")}</nav>` : ""}
      <div class="downloads">
        <h2>离线使用</h2>
        <a href="${studio}" download="HelpfulFlow-Studio.html">${icon(Download, 16)}工作台 HTML</a>
        <a href="${demo}" download="HelpfulFlow.html">${icon(Download, 16)}业务演示 HTML</a>
      </div>
    </aside>
  </div>
  <dialog id="search" aria-label="搜索文档">
    <div class="search-field">${icon(Search, 21)}<input type="search" aria-label="搜索" placeholder="输入关键词搜索文档" autocomplete="off"><button class="icon-button" aria-label="关闭搜索">${icon(X, 20)}</button></div>
    <div id="results" aria-live="polite"></div>
  </dialog>
  <div class="toast" role="status"></div>
</body>
</html>`;
}
