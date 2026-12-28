import {
  Check,
  Clapperboard,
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
import languages from "../examples/languages.json" with { type: "json" };

// GitHub mark from Simple Icons v13 (CC0).
const githubIcon = `<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
</svg>`;

export const analyticsScript =
  '<script src="https://web.jiaxiang.wang/api/script.js?siteId=12f53d63af93" defer></script>';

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

export function codeSample(language, html, labels) {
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
    <div class="snippet-bar">${label}<button class="copy icon-button" aria-label="${labels.copy}" title="${labels.copy}">${icon(Clipboard, 16)}${icon(Check, 16)}</button></div>
    <pre tabindex="0"><code>${html}</code></pre>
  </div>`;
}

export function playground(code, labels, studio) {
  return `<section class="example" aria-label="${labels.example}">
    <div class="example-bar">
      <button aria-pressed="true" data-view="demo">${icon(Eye)}${labels.preview}</button>
      <button aria-pressed="false" data-view="source">${icon(CodeXml)}${labels.code}</button>
      <button class="icon-button" data-reset aria-label="${labels.reset}" title="${labels.reset}">${icon(RotateCcw, 16)}</button>
      <button class="icon-button" data-expand aria-label="${labels.expand}" title="${labels.expand}">${icon(Expand, 16)}</button>
    </div>
    <div data-pane="demo">
      <div id="flow-example"><p>${labels.fallback}</p></div>
      <div class="example-caption">${icon(MousePointerClick, 16)}<span>${labels.tryStep}</span><a href="${studio}">${icon(PanelsTopLeft, 16)}${labels.openStudio}</a></div>
    </div>
    <div data-pane="source" hidden>${code}</div>
  </section><dialog id="expanded" aria-label="${labels.expand}"></dialog>`;
}

function sidebar(root, page, navigation) {
  return navigation
    .map(
      (group) => `<div class="nav-group">
    <h2>${group.title}</h2>
    ${group.pages.map((item) => `<a href="${root}${item.path}" ${item.path === page.path ? 'aria-current="page"' : ""}>${icon(item.icon)}${item.label}</a>`).join("")}
  </div>`,
    )
    .join("");
}

function downloadLinks(root, labels, size) {
  const downloadIcon = icon(Download, size);
  return `<a href="${root}downloads/HelpfulFlow-Studio.html" download>${downloadIcon}${labels.downloadStudio}</a>
    <a href="${root}downloads/HelpfulFlow.html" download>${downloadIcon}${labels.downloadDemo}</a>
    <a href="${root}downloads/HelpfulFlow-Agent.html" download>${downloadIcon}${labels.downloadReceiving}</a>`;
}

function pager(root, page, pages, labels) {
  const index = pages.indexOf(page);
  const previous = pages[index - 1];
  const next = pages[index + 1];
  return `<nav class="pager" aria-label="${labels.pager}">
    ${previous ? `<a href="${root}${previous.path}"><span>${labels.previous}</span>${previous.label}</a>` : ""}
    ${next ? `<a class="next" href="${root}${next.path}"><span>${labels.next}</span>${next.label}</a>` : ""}
  </nav>`;
}

export function renderPage({
  page,
  root,
  content,
  toc,
  description,
  version,
  navigation,
  labels,
  bootstrap,
  canonical,
  sections,
  route,
}) {
  const home = page.path === "";
  const { language } = page;
  const locale = languages[language].tag;
  const docs = `${root}${language}/`;
  const studio = `${root}preview/HelpfulFlow-Studio.html?lang=${language}`;
  const demo = `${root}preview/HelpfulFlow.html?lang=${language}`;
  const receiving = `${root}preview/HelpfulFlow-Agent.html?lang=${language}`;
  const replay = `${receiving}&amp;mode=codex`;
  const pages = navigation.flatMap((section) => section.pages);
  const alternatives = Object.entries(languages).map(([code, details]) => {
    const href = `${root}${code}/${page.path}`;
    return { ...details, code, href };
  });
  const title = `${page.label} · HelpfulFlow`;
  return `<!doctype html>
<html lang="${locale}" data-route="${route}" data-page="${page.path}" data-root="${root}">
<head>
  <meta charset="utf-8">
  <script>${bootstrap}</script>
  <link rel="canonical" href="${canonical}${language}/${page.path}">
  ${alternatives.map(({ code, tag }) => `<link rel="alternate" hreflang="${tag}" href="${canonical}${code}/${page.path}">`).join("")}
  <link rel="alternate" hreflang="x-default" href="${canonical}${page.path}">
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
  ${analyticsScript}
</head>
<body data-root="${docs}">
  <a href="#content" class="skip">${labels.skip}</a>
  <header class="topbar">
    <div class="topbar-inner">
      <button class="icon-button mobile-nav" aria-label="${labels.navigation}" aria-expanded="false" aria-controls="navigation">${icon(Menu, 21)}</button>
      <a class="brand" href="${docs}"><img src="${root}assets/helpful-flow.svg" width="27" height="27" alt="">HelpfulFlow</a>
      <a class="version" href="${docs}changelog/">v${version}</a>
      <nav aria-label="${labels.primary}">
        <a href="${docs}" aria-current="true">${labels.docs}</a>
        <a href="${studio}">${labels.studio}</a>
        <a href="${demo}">${labels.demo}</a>
        <a href="${replay}">${labels.replay}</a>
      </nav>
      <button class="find" aria-label="${labels.find}">${icon(Search)}<span>${labels.find}</span><kbd>⌘ K</kbd></button>
      ${alternatives
        .filter(({ code }) => code !== language)
        .map(
          ({ href, code, tag, name }) =>
            `<a class="icon-button language" data-language="${code}" data-sections="${sections[code].join(" ")}" lang="${tag}" hreflang="${tag}" href="${href}" title="${name}" aria-label="${name}">${icon(Languages, 18)}<span>${name}</span></a>`,
        )
        .join("")}
      <button class="icon-button theme" title="${labels.theme}" aria-label="${labels.theme}">${icon(Moon, 19)}${icon(Sun, 19)}</button>
      <a class="icon-button github" href="https://github.com/iWangJiaxiang/helpful-flow"
        target="_blank" rel="noopener noreferrer" title="${labels.github}" aria-label="${labels.github}">
        ${githubIcon}
      </a>
    </div>
  </header>
  <div class="layout">
    <div class="scrim" hidden></div>
    <nav id="navigation" aria-label="${labels.navigation}">
      <div class="nav-group small-links"><a href="${studio}">${icon(PanelsTopLeft)}${labels.studio}</a><a href="${demo}">${icon(Eye)}${labels.demo}</a><a href="${replay}">${icon(Clapperboard)}${labels.replay}</a></div>
      ${sidebar(docs, page, navigation)}
      <div class="nav-group small-links">
        <h2>${labels.offline}</h2>
        ${downloadLinks(root, labels, 17)}
      </div>
    </nav>
    <main id="content" tabindex="-1">
      <div class="crumbs"><span>${page.group}</span><span aria-hidden="true">/</span>${page.label}</div>
      <article lang="${locale}">${content}</article>
      ${pager(docs, page, pages, labels)}
      <footer>© 2026 Jiaxiang Wang 王嘉祥 · <a href="${docs}license/">MIT License</a></footer>
    </main>
    <aside aria-label="${labels.contents}">
      ${toc.length ? `<h2>${icon(List, 16)}${labels.contents}</h2><nav>${toc.map((item) => `<a href="#${item.id}">${escapeHtml(item.title)}</a>`).join("")}</nav>` : ""}
      <div class="downloads">
        <h2>${labels.offline}</h2>
        ${downloadLinks(root, labels, 16)}
      </div>
    </aside>
  </div>
  <dialog id="search" aria-label="${labels.find}">
    <div class="search-field">${icon(Search, 21)}<input type="search" aria-label="${labels.search}" placeholder="${labels.placeholder}" autocomplete="off"><button class="icon-button" aria-label="${labels.closeSearch}">${icon(X, 20)}</button></div>
    <div id="results" aria-live="polite"></div>
  </dialog>
  <div class="toast" role="status"></div>
</body>
</html>`;
}
