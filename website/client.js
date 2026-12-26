const root = document.documentElement;
const chinese = root.lang.startsWith("zh");
const messages = chinese
  ? {
      copied: "代码已复制",
      selected: "已选中代码，请手动复制",
      close: "关闭放大示例",
      empty: "没有找到相关内容，请换一个关键词。",
      loading: "正在加载文档…",
      failed: "索引暂时不可用，请使用左侧目录。",
    }
  : {
      copied: "Code copied",
      selected: "Code selected. Copy it with your keyboard.",
      close: "Close expanded example",
      empty: "No results. Try a different keyword.",
      loading: "Loading docs…",
      failed: "Search is unavailable. Browse the navigation instead.",
    };
const menu = document.querySelector(".mobile-nav");
const curtain = document.querySelector(".scrim");
const navigation = document.querySelector("#navigation");
const search = document.querySelector("#search");
const searchInput = search.querySelector("input");
const results = document.querySelector("#results");
const toast = document.querySelector(".toast");
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
document.querySelector(".find kbd").textContent = isMac ? "⌘ K" : "Ctrl K";

let noticeTimer;
function notify(message) {
  window.clearTimeout(noticeTimer);
  toast.textContent = message;
  noticeTimer = window.setTimeout(() => {
    toast.textContent = "";
  }, 2000);
}

function toggleNavigation(open) {
  menu.setAttribute("aria-expanded", String(open));
  curtain.hidden = !open;
  document.body.classList.toggle("drawer", open);
  document.querySelector("main").inert = open;
  if (open) navigation.querySelector('[aria-current="page"]').focus();
}
menu.addEventListener("click", () => toggleNavigation(curtain.hidden));
curtain.addEventListener("click", () => toggleNavigation(false));
matchMedia("(max-width: 860px)").addEventListener("change", () => toggleNavigation(false));
const selected = navigation.querySelector('[aria-current="page"]');
if (selected.offsetTop + selected.offsetHeight > navigation.clientHeight) {
  navigation.scrollTop = selected.offsetTop - navigation.clientHeight / 2;
}

document.querySelector(".theme").addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("helpful-flow-theme", theme);
  } catch {
    /* Storage is optional. */
  }
});

for (const button of document.querySelectorAll("[data-manager]")) {
  button.addEventListener("click", () => {
    const manager = button.dataset.manager;
    for (const option of button.parentElement.querySelectorAll("[data-manager]")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    const action = manager === "npm" ? "install" : "add";
    button
      .closest(".snippet")
      .querySelector("code").textContent = `${manager} ${action} helpful-flow`;
  });
}
for (const button of document.querySelectorAll(".copy")) {
  button.addEventListener("click", async () => {
    const code = button.closest(".snippet").querySelector("code");
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.classList.add("copied");
      notify(messages.copied);
      window.setTimeout(() => button.classList.remove("copied"), 1800);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notify(messages.selected);
    }
  });
}

const example = document.querySelector(".example");
if (example) {
  const expanded = document.querySelector("#expanded");
  const expand = example.querySelector("[data-expand]");
  const reset = example.querySelector("[data-reset]");
  const options = example.querySelectorAll(".example-bar [data-view]");
  for (const option of options) {
    option.addEventListener("click", () => {
      for (const item of options) item.setAttribute("aria-pressed", String(item === option));
      for (const pane of example.querySelectorAll("[data-pane]"))
        pane.hidden = pane.dataset.pane !== option.dataset.view;
      reset.hidden = option.dataset.view !== "demo";
    });
  }
  const originalLabel = expand.title;
  expand.addEventListener("click", () => {
    if (expanded.open) {
      expanded.close();
      return;
    }
    expanded.append(example);
    expanded.showModal();
    expand.title = messages.close;
    expand.setAttribute("aria-label", messages.close);
    expand.focus();
  });
  expanded.addEventListener("close", () => {
    expanded.before(example);
    expand.title = originalLabel;
    expand.setAttribute("aria-label", expand.title);
    expand.focus();
  });
}

const tocLinks = Array.from(document.querySelectorAll("aside nav a"));
const headings = Array.from(document.querySelectorAll("article h2"));
const sections = Array.from(document.querySelectorAll("article h2, article h3"));
function syncLanguageLinks() {
  let id = location.hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // Ignore malformed fragments in shared URLs.
  }
  const current = document.getElementById(id);
  for (const link of document.querySelectorAll("[data-language]")) {
    const translated = link.dataset.sections.split(" ");
    const index = sections.indexOf(current);
    // The quick starts and READMEs are independently written.
    if (root.dataset.page === "") {
      link.hash = current?.id === "install" ? "安装" : current?.id === "安装" ? "install" : "";
    } else if (translated.length === sections.length && index >= 0) {
      link.hash = translated[index];
    } else {
      link.hash = "";
    }
  }
}
syncLanguageLinks();
window.addEventListener("hashchange", syncLanguageLinks);

function updateOutline() {
  let current = 0;
  for (const [index, heading] of headings.entries()) {
    if (heading.getBoundingClientRect().top <= 128) current = index;
  }
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2)
    current = headings.length - 1;
  for (const [index, link] of tocLinks.entries()) {
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
updateOutline();
window.addEventListener("scroll", updateOutline, { passive: true });

let index;
let activeResult = 0;
function showResults() {
  if (!index) return;
  const query = searchInput.value.toLowerCase().trim();
  const terms = query.split(/\s+/);
  const matches = index.filter((entry) => {
    if (!query) return entry.title === entry.page;
    const text = [entry.page, entry.title, entry.text].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  const score = (entry) =>
    entry.title.toLowerCase().includes(query)
      ? 2
      : entry.page.toLowerCase().includes(query)
        ? 1
        : 0;
  matches.sort((first, second) => score(second) - score(first));
  results.replaceChildren();
  for (const entry of matches.slice(0, 40)) {
    const link = document.createElement("a");
    link.href = document.body.dataset.root + entry.url;
    const name = document.createElement("strong");
    name.textContent = entry.page === entry.title ? entry.page : `${entry.page} / ${entry.title}`;
    const detail = document.createElement("span");
    const start = Math.max(0, entry.text.toLowerCase().indexOf(terms[0]) - 12);
    detail.textContent = (start > 0 ? "…" : "") + entry.text.slice(start, start + 85);
    link.append(name, detail);
    link.addEventListener("click", () => search.close());
    results.append(link);
  }
  if (!matches.length) results.textContent = messages.empty;
  activeResult = 0;
  results.firstElementChild?.classList.add("active");
  results.scrollTop = 0;
}
async function openSearch() {
  if (search.open) return;
  toggleNavigation(false);
  search.showModal();
  searchInput.value = "";
  searchInput.focus();
  if (!index) {
    results.textContent = messages.loading;
    try {
      const response = await fetch(`${document.body.dataset.root}search.json`);
      if (!response.ok) throw new Error("Missing index");
      index = await response.json();
    } catch {
      results.textContent = messages.failed;
      return;
    }
  }
  showResults();
}
document.querySelector(".find").addEventListener("click", openSearch);
search.querySelector("button").addEventListener("click", () => search.close());
searchInput.addEventListener("input", showResults);
searchInput.addEventListener("keydown", (event) => {
  if (event.isComposing) return;
  if (event.key === "Escape") {
    event.preventDefault();
    search.close();
    return;
  }
  if (!results.children.length) return;
  if (event.key === "Enter") {
    event.preventDefault();
    results.children[activeResult].click();
  }
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  const count = results.children.length;
  results.children[activeResult].classList.remove("active");
  activeResult = (activeResult + (event.key === "ArrowDown" ? 1 : -1) + count) % count;
  const active = results.children[activeResult];
  active.classList.add("active");
  active.scrollIntoView({ block: "nearest" });
});
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientY < rect.top ||
        event.clientY > rect.bottom ||
        event.clientX < rect.left ||
        event.clientX > rect.right)
    )
      dialog.close();
  });
}
document.addEventListener("keydown", (event) => {
  if (event.isComposing || event.defaultPrevented) return;
  if (event.key === "Escape" && !curtain.hidden) {
    toggleNavigation(false);
    menu.focus();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openSearch();
  }
});
