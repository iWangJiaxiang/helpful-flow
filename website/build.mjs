import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, extname, join, posix } from "node:path";
import { build } from "esbuild";
import highlight from "highlight.js";
import { Marked, Renderer } from "marked";
import { pages } from "./pages.mjs";
import { codeSample, escapeHtml, playground, renderPage } from "./template.mjs";

const output = "docs-dist";
const manifest = JSON.parse(await readFile("package.json", "utf8"));
const searchIndex = [];
const pageBySource = new Map(pages.map((page) => [page.source, page]));
const anchors = new Map();
const references = [];
const example = (await readFile("website/WritingGuide.tsx", "utf8"))
  .replace("../src/index.js", manifest.name)
  .replace("../styles.css", `${manifest.name}/styles.css`);

function highlightCode(text, language) {
  if (text === "npm install helpful-flow") return codeSample("sh", text);
  const html = highlight.getLanguage(language)
    ? highlight.highlight(text, { language }).value
    : escapeHtml(text);
  return codeSample(language, html);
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

function renderMarkdown(page, markdown, root) {
  const renderer = new Renderer();
  const toc = [];
  const ids = new Set(["content"]);
  anchors.set(page.path, ids);
  function resolveLink(url) {
    // Keep public README links portable in local previews and project subdirectories.
    if (url.startsWith(manifest.homepage)) {
      const sitePath = url.slice(manifest.homepage.length);
      const [pathWithQuery, anchor] = sitePath.split("#");
      const [destination] = pathWithQuery.split("?");
      references.push({ from: page.source, destination, anchor });
      return root + sitePath;
    }
    if (/^https?:\/\//.test(url) || url.startsWith("mailto:")) return url;
    const [file, anchor] = url.split("#");
    const source = file ? posix.join(dirname(page.source), file) : page.source;
    const target = pageBySource.get(source);
    if (!target && !/^(docs\/assets|examples\/dsl|schema)\//.test(source)) {
      throw new Error(`Unmapped link in ${page.source}: ${url}`);
    }
    const destination = target ? target.path : source;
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
    return `<h${depth} id="${id}">${html}</h${depth}>\n`;
  };
  renderer.code = ({ text, lang }) => highlightCode(text, lang || "text");
  renderer.table = function (token) {
    return `<div class="table-scroll" tabindex="0">${Renderer.prototype.table.call(this, token)}</div>`;
  };
  const parsed = new Marked({ renderer }).parse(markdown, { async: false });
  const sections = parsed.split(/(?=<h2 id=")/);
  for (const [index, section] of sections.entries()) {
    const heading = toc[index - 1];
    const text = plainText(
      section
        .replace(/<div class="snippet">[\s\S]*?<\/pre>\s*<\/div>/g, " ")
        .replace(/<h[12].*?<\/h[12]>/g, " "),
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
      ? parsed.replace("<!-- live-flow -->", playground(highlightCode(example.trim(), "tsx")))
      : parsed;
  return { content, toc, description };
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
for (const file of await readdir("docs")) {
  if (file.endsWith(".md") && !pageBySource.has(`docs/${file}`))
    throw new Error(`Missing navigation for ${file}`);
}
for (const page of pages) {
  const source = await readFile(page.source, "utf8");
  const markdown =
    page.source === "LICENSE"
      ? `# MIT License\n\n${source.split("\n").slice(2).join("\n")}`
      : source;
  const root = page.path === "" ? "./" : "../";
  const html = renderPage({
    page,
    root,
    version: manifest.version,
    ...renderMarkdown(page, markdown, root),
  });
  await mkdir(join(output, page.path), { recursive: true });
  await writeFile(join(output, page.path, "index.html"), html);
}
for (const { from, destination, anchor } of references) {
  const path = anchors.has(destination) ? join(destination, "index.html") : destination;
  await readFile(join(output, path));
  if (anchor && !anchors.get(destination)?.has(anchor))
    throw new Error(`Unknown anchor from ${from}: ${destination}#${anchor}`);
}
await writeFile(join(output, "search.json"), JSON.stringify(searchIndex));
console.log(
  `Generated ${pages.length} static pages, ${searchIndex.length} searchable sections, and 2 demos.`,
);
