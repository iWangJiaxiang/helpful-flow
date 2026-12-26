import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, extname, join, posix } from "node:path";
import { build } from "esbuild";
import highlight from "highlight.js";
import { Marked, Renderer } from "marked";
import languages from "../examples/languages.json" with { type: "json" };
import { sampleText } from "../examples/samples.ts";
import { navigationFor } from "./pages.mjs";
import { codeSample, escapeHtml, playground, renderPage } from "./template.mjs";

const output = "docs-dist";
const manifest = JSON.parse(await readFile("package.json", "utf8"));
const localized = Object.keys(languages).map((language) => {
  const navigation = navigationFor(language);
  return { language, navigation, pages: navigation.flatMap((group) => group.pages) };
});
const pageBySource = new Map();
for (const { pages } of localized) {
  for (const page of pages) pageBySource.set(page.source, page);
}
const routes = new Set([...pageBySource.values()].map((page) => page.path));
const languageScript = await build({
  entryPoints: ["website/language.ts"],
  bundle: true,
  minify: true,
  write: false,
});
const bootstrap = languageScript.outputFiles[0].text;
const anchors = new Map();
const references = [];
const example = (await readFile("website/WritingGuide.tsx", "utf8"))
  .replace("../src/index.js", manifest.name)
  .replace("../styles.css", `${manifest.name}/styles.css`);

function highlightCode(text, language, labels) {
  if (text === "npm install helpful-flow") return codeSample("sh", text, labels);
  const html = highlight.getLanguage(language)
    ? highlight.highlight(text, { language }).value
    : escapeHtml(text);
  return codeSample(language, html, labels);
}

function plainText(markup) {
  return markup
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function renderMarkdown({ page, markdown, root, labels, exampleCode, searchIndex }) {
  const renderer = new Renderer();
  const toc = [];
  const searchableHeadings = [];
  const ids = new Set(["content"]);
  const { language } = page;
  const prefix = `${language}/`;
  anchors.set(prefix + page.path, ids);
  function resolveLink(url) {
    // Keep public README links portable in local previews and project subdirectories.
    if (url.startsWith(manifest.homepage)) {
      const sitePath = url.slice(manifest.homepage.length);
      const [pathWithQuery, anchor] = sitePath.split("#");
      const [path, query] = pathWithQuery.split("?");
      const destination =
        routes.has(path) || path.startsWith("examples/dsl/") ? prefix + path : path;
      const params = new URLSearchParams(query);
      if (path.startsWith("preview/")) params.set("lang", language);
      references.push({ from: page.source, destination, anchor });
      return `${root}${destination}${params.size ? `?${params}` : ""}${anchor ? `#${anchor}` : ""}`;
    }
    if (/^https?:\/\//.test(url) || url.startsWith("mailto:")) return url;
    const [file, anchor] = url.split("#");
    const source = file ? posix.join(dirname(page.source), file) : page.source;
    const target = pageBySource.get(source);
    if (!target && !/^(docs\/assets|examples\/dsl|schema)\//.test(source)) {
      throw new Error(`Unmapped link in ${page.source}: ${url}`);
    }
    const destination = target
      ? prefix + target.path
      : source.startsWith("examples/dsl/")
        ? prefix + source
        : source;
    references.push({ from: page.source, destination, anchor });
    return `${root}${destination}${anchor ? `#${anchor}` : ""}`;
  }
  renderer.link = function (token) {
    return Renderer.prototype.link.call(this, { ...token, href: resolveLink(token.href) });
  };
  renderer.image = function (token) {
    return Renderer.prototype.image.call(this, { ...token, href: resolveLink(token.href) });
  };
  renderer.heading = function ({ tokens, depth }) {
    const html = this.parser.parseInline(tokens);
    const title = plainText(html);
    const base =
      title
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, "")
        .replace(/\s+/g, "-") || "section";
    let id = base;
    let suffix = 1;
    while (ids.has(id)) id = `${base}-${suffix++}`;
    ids.add(id);
    if (depth === 2) toc.push({ id, title });
    if (depth === 2 || depth === 3) searchableHeadings.push({ id, title });
    return `<h${depth} id="${id}">${html}</h${depth}>\n`;
  };
  renderer.code = ({ text, lang }) => highlightCode(text, lang || "text", labels);
  renderer.table = function (token) {
    return `<div class="table-scroll" tabindex="0">${Renderer.prototype.table.call(this, token)}</div>`;
  };
  const parsed = new Marked({ renderer }).parse(markdown, { async: false });
  const sections = searchIndex ? parsed.split(/(?=<h[23] id=")/) : [];
  for (const [index, section] of sections.entries()) {
    const heading = searchableHeadings[index - 1];
    const text = plainText(
      section
        .replace(/<div class="snippet">[\s\S]*?<\/pre>\s*<\/div>/g, " ")
        .replace(/<h[123].*?<\/h[123]>/g, " "),
    );
    searchIndex.push({
      page: page.label,
      title: heading?.title || page.label,
      url: page.path + (heading ? `#${heading.id}` : ""),
      text,
    });
  }
  const description = plainText(parsed.match(/<p>(.*?)<\/p>/s)?.[1] ?? page.label).slice(0, 156);
  const content =
    page.path === ""
      ? parsed.replace(
          "<!-- live-flow -->",
          playground(
            highlightCode(exampleCode.trim(), "tsx", labels),
            labels,
            `${root}preview/HelpfulFlow-Studio.html?lang=${language}`,
          ),
        )
      : parsed;
  return { content, toc, searchableHeadings, description };
}

await rm(output, { recursive: true, force: true });
await mkdir(join(output, "assets"), { recursive: true });
for (const file of ["website/docs.css", "website/client.js", "examples/helpful-flow.svg"]) {
  await cp(file, join(output, "assets", posix.basename(file)));
}
for (const directory of ["docs/assets", "examples/dsl", "schema", "preview"]) {
  const extension =
    directory === "preview" ? ".html" : directory === "docs/assets" ? ".png" : ".json";
  for (const file of await readdir(directory)) {
    if (extname(file) !== extension) continue;
    if (directory === "preview" && !["HelpfulFlow.html", "HelpfulFlow-Studio.html"].includes(file))
      continue;
    await cp(join(directory, file), join(output, directory, file));
  }
}
for (const demo of ["HelpfulFlow.html", "HelpfulFlow-Studio.html"]) {
  await readFile(join(output, "preview", demo));
}
await build({
  entryPoints: ["website/playground.tsx"],
  outdir: join(output, "assets"),
  bundle: true,
  minify: true,
  legalComments: "inline",
  define: { "process.env.NODE_ENV": '"production"' },
});
for (const directory of ["docs", "docs/en"]) {
  for (const file of await readdir(directory)) {
    if (file.endsWith(".md") && !pageBySource.has(`${directory}/${file}`))
      throw new Error(`Missing navigation for ${directory}/${file}`);
  }
}
const renderedPages = [];
const outlines = new Map();
for (const { language, navigation, pages } of localized) {
  const sampleDirectory = join(output, language, "examples/dsl");
  await mkdir(sampleDirectory, { recursive: true });
  await cp("schema", join(output, language, "schema"), { recursive: true });
  for (const file of await readdir(join(output, "examples/dsl"))) {
    const sample = JSON.parse(await readFile(join(output, "examples/dsl", file), "utf8"));
    await writeFile(join(sampleDirectory, file), `${sampleText(sample, language)}\n`);
  }
  const searchIndex = [];
  const labels = JSON.parse(await readFile(`website/${language}.json`, "utf8"));
  const exampleContent = await readFile(`website/writing.${language}.json`, "utf8");
  const exampleCode = example.replace(
    'import example from "./writing.en.json";',
    () => `const example = ${exampleContent.trim()};`,
  );
  for (const page of pages) {
    const source = await readFile(page.source, "utf8");
    const markdown =
      page.source === "LICENSE"
        ? `# MIT License\n\n${source.split("\n").slice(2).join("\n")}`
        : source;
    // Existing unprefixed URLs are language-neutral. They also work without JavaScript.
    const routesForPage = language === "en" ? [language, ""] : [language];
    for (const route of routesForPage) {
      const path = route ? `${route}/${page.path}` : page.path;
      const root = "../".repeat(path.split("/").filter(Boolean).length) || "./";
      const rendered = {
        page,
        root,
        labels,
        navigation,
        route,
        bootstrap,
        canonical: manifest.homepage,
        version: manifest.version,
        ...renderMarkdown({
          page,
          markdown,
          root,
          labels,
          exampleCode,
          searchIndex: route ? searchIndex : null,
        }),
      };
      renderedPages.push({ path, rendered });
      if (!outlines.has(page.path)) outlines.set(page.path, {});
      outlines.get(page.path)[language] = rendered.searchableHeadings.map((item) => item.id);
    }
  }
  await writeFile(join(output, language, "search.json"), JSON.stringify(searchIndex));
  if (language === "en")
    await cp(join(output, language, "search.json"), join(output, "search.json"));
  console.log(
    `${language}: ${pages.length} static pages and ${searchIndex.length} searchable sections.`,
  );
}
// A switch keeps the current section whenever the two editions share an outline.
for (const { path, rendered } of renderedPages) {
  const sections = outlines.get(rendered.page.path);
  const html = renderPage({ ...rendered, sections });
  await mkdir(join(output, path), { recursive: true });
  await writeFile(join(output, path, "index.html"), html);
}
for (const { from, destination, anchor } of references) {
  const path = anchors.has(destination) ? join(destination, "index.html") : destination;
  await readFile(join(output, path));
  if (anchor && !anchors.get(destination)?.has(anchor))
    throw new Error(`Unknown anchor from ${from}: ${destination}#${anchor}`);
}
