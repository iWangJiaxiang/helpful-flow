import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { build } from "esbuild";

const icon = await readFile("examples/helpful-flow.svg", "base64");

async function renderDemo(entry, filename, title) {
  const bundle = await build({
    entryPoints: [entry],
    outfile: "preview/demo.js",
    bundle: true,
    loader: { ".svg": "dataurl" },
    minify: true,
    legalComments: "inline",
    define: { "process.env.NODE_ENV": '"production"' },
    metafile: true,
    write: false,
  });

  const packages = new Set();
  for (const file of Object.keys(bundle.metafile.inputs)) {
    if (!file.includes("node_modules/")) continue;
    const prefix = file.slice(0, file.lastIndexOf("node_modules/") + "node_modules/".length);
    const segments = file.slice(prefix.length).split("/");
    const name = segments.slice(0, segments[0].startsWith("@") ? 2 : 1).join("/");
    packages.add(prefix + name);
  }

  const notices = [];
  for (const folder of [...packages].sort()) {
    const filenames = await readdir(folder);
    const license = filenames.find((filename) => /^licen[cs]e(\..+)?$/i.test(filename));
    if (!license) throw new Error(`Missing license in ${folder}`);
    const manifest = JSON.parse(await readFile(join(folder, "package.json"), "utf8"));
    notices.push(
      `${manifest.name}@${manifest.version}\n${await readFile(join(folder, license), "utf8")}`,
    );
  }

  const css = bundle.outputFiles.find((file) => file.path.endsWith(".css")).text;
  const javascript = bundle.outputFiles.find((file) => file.path.endsWith(".js")).text;
  const output = `preview/${filename}.html`;
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:image/svg+xml;base64,${icon}"><title>${title}</title><style>${css}</style></head>
<body><div id="demo"></div><script>${javascript.replace(/<\/script/gi, "<\\/script")}</script>
<script type="text/plain" id="open-source-notices">${notices.join("\n\n").replace(/<\/script/gi, "<\\/script")}</script>
</body></html>`;
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, html);
  console.log(`Built ${output} with ${packages.size} third-party notices.`);
}

await renderDemo("examples/demo.tsx", "HelpfulFlow", "HelpfulFlow · Workflow demo");
await renderDemo(
  "examples/receiving-demo.tsx",
  "HelpfulFlow-Agent",
  "HelpfulFlow · Receiving demo",
);
await renderDemo(
  "examples/workbench.tsx",
  "HelpfulFlow-Studio",
  "HelpfulFlow Studio · Workflow editor",
);
