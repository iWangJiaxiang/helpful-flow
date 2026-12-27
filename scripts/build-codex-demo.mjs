import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { build } from "esbuild";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    locale: { type: "string", default: "zh" },
    "no-instructions": { type: "boolean", default: false },
  },
});
const language = values.locale;
if (!["zh", "en"].includes(language) || positionals.length > 1) {
  throw new Error("Usage: npm run demo:codex -- [directory] [--locale en|zh] [--no-instructions]");
}

const instructions = {
  zh: `# 本地业务示例

这里的订单和库存都是模拟数据。收到请求后，先读本目录的 llms.txt，选出相关流程，再查看这项功能的前后步骤。

运行 node app.mjs --help 查看可用命令。只通过这些命令办理业务，不要直接修改文件或访问外部系统。
如果用户只问在哪里操作，告诉他页面位置即可。用户明确要求办理时，先查当前记录，核对条件和必填信息。缺少信息就先问清楚。
提交后再查一次，告诉用户办了什么、为什么走这条路径，以及如何核对结果。
`,
  en: `# Local business demo

All orders and inventory here are fictional. Read llms.txt in this directory, choose the relevant workflow and check what comes before and after the requested step.

Run node app.mjs --help to see what the app can do. Use only those commands. Do not edit files directly or contact external systems.
If the user asks for directions, give them the page location and stop. Only submit when the user has asked you to act and you have checked the live record, requirements and inputs. Ask for any missing information.
After submitting, look up the result. Tell the user what you did, why that branch applied and how they can verify the outcome.
`,
};

// Generate a fresh ledger without overwriting an earlier run.
const root = resolve(positionals[0] ?? "preview");
await mkdir(root, { recursive: true });
const directory = await mkdtemp(join(root, "helpful-flow-codex-"));
const app = join(directory, "app.mjs");
await build({
  entryPoints: ["examples/receiving/local-system.ts"],
  outfile: app,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  define: { "process.env.HELPFUL_FLOW_DEMO_LANGUAGE": JSON.stringify(language) },
});

await mkdir(join(directory, "receipts"));
await mkdir(join(directory, "flows"));
if (!values["no-instructions"]) {
  await writeFile(join(directory, "AGENTS.md"), instructions[language]);
}

const { workflowGuides } = await import(pathToFileURL(app).href);
const catalog = [language === "zh" ? "# 业务流程目录" : "# Workflows", ""];
for (const guide of workflowGuides()) {
  const filename = `flows/${guide.name}.md`;
  await writeFile(join(directory, filename), guide.content);
  catalog.push(`- [${guide.title}](${filename})`);
}
const searchHint =
  language === "zh"
    ? "运行 node app.mjs find <关键词或步骤 ID>，可以查看前后步骤、分支条件和可用工具。"
    : "Run node app.mjs find <keyword or step ID> to see adjacent steps, branch conditions and available tools.";
catalog.push("", searchHint, "");
await writeFile(join(directory, "llms.txt"), catalog.join("\n"));
console.log(directory);
