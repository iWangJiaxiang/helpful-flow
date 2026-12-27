#!/usr/bin/env node
import { constants } from "node:fs";
import { access, lstat, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { getAgentContext, serializeAgentGuide } from "../dist/agent.js";
import { compileAppearance, compileFlow, serializeFlow } from "../dist/dsl.js";

const help = `HelpfulFlow CLI

Usage
  helpful-flow check <input.flow.json | part.module.json | skin.appearance.json> [...]
  helpful-flow compile <input.flow.json> -o <output.ts|output.mjs|output.json>
  helpful-flow agent <input.flow.json> [--query <text> | --id <step>] [-o <output.txt|output.md|output.json>] [--locale en|zh]

Agent
  Prints JSON for visible steps and their immediate neighbors. Search by name,
  alias, description, ID or local route. Use --id for one exact step.
  Write a local Markdown guide with -o llms.txt. Labels default to English.

Examples
  helpful-flow check flows/purchase.flow.json
  helpful-flow compile flows/purchase.flow.json -o src/generated/purchase.ts
  helpful-flow agent flows/purchase.flow.json --query stock
  helpful-flow agent flows/purchase.flow.json --id review
  helpful-flow agent flows/purchase.flow.json -o flows/llms.txt`;

async function readSource(filename) {
  if ((await stat(filename)).size > 256 * 1024) {
    throw new Error("[LIMIT] Source exceeds 256 KiB.");
  }
  const bytes = await readFile(filename);
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function summary(flow) {
  const steps = flow.nodes.length;
  const edges = flow.edges.length;
  return `${steps} ${steps === 1 ? "step" : "steps"}, ${edges} ${edges === 1 ? "edge" : "edges"}`;
}

// Check all outputs before writing any of them. Different paths, including
// links, can refer to the same source or to the same existing destination.
async function checkDestinations(input, filenames) {
  const source = await stat(input, { bigint: true });
  const files = [source];
  for (const filename of filenames) {
    let destination;
    try {
      destination = await lstat(filename, { bigint: true });
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    if (destination.isSymbolicLink()) {
      // Do not follow a dangling link into an output that has yet to be created.
      destination = await stat(filename, { bigint: true });
    }
    if (!destination.isFile()) throw new Error(`Expected an output file: ${filename}`);
    if (files.some((file) => file.dev === destination.dev && file.ino === destination.ino)) {
      throw new Error("The input and all output files must be separate files.");
    }
    await access(filename, constants.W_OK);
    files.push(destination);
  }
}

function checkOutputPath(input, output) {
  if (resolve(input) === resolve(output) || /\.(flow|module|appearance)\.json$/i.test(output)) {
    throw new Error("Keep the generated file separate from source files.");
  }
}

async function compileFile(input, output) {
  const format = extname(output);
  if (![".ts", ".mjs", ".json"].includes(format) || output.endsWith(".d.ts")) {
    throw new Error("Choose a .ts, .mjs or .json output file.");
  }
  checkOutputPath(input, output);
  const flow = compileFlow(await readSource(input));
  const types = format === ".mjs" ? `${output.slice(0, -4)}.d.mts` : undefined;
  await checkDestinations(input, types ? [output, types] : [output]);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, serializeFlow(flow, format.slice(1)));
  if (types) {
    const manifest = JSON.parse(
      await readFile(new URL("../package.json", import.meta.url), "utf8"),
    );
    const dslImport = JSON.stringify(`${manifest.name}/dsl`);
    await writeFile(
      types,
      `import type { CompiledFlow } from ${dslImport};\ndeclare const flow: CompiledFlow;\nexport default flow;\n`,
    );
  }
  console.log(`${input} → ${output} (${summary(flow)})`);
}

function parseAgentOptions(args) {
  const { values } = parseArgs({
    args,
    options: {
      query: { type: "string" },
      id: { type: "string" },
      out: { type: "string", short: "o" },
      locale: { type: "string", default: "en" },
    },
  });
  const { query, id, out, locale } = values;
  if (query !== undefined && id !== undefined) throw new Error("Choose either --query or --id.");
  if (Object.values(values).some((value) => !value.trim())) {
    throw new Error("Agent options require non-blank values.");
  }
  if (locale !== "en" && locale !== "zh") throw new Error("Choose --locale en or zh.");
  if (out && ![".txt", ".md", ".json"].includes(extname(out))) {
    throw new Error("Choose a .txt, .md or .json output file.");
  }
  return values;
}

async function agentFile(input, { query, id, out, locale }) {
  const flow = compileFlow(await readSource(input));
  const context = getAgentContext(flow, { query, id });
  const contents =
    out && extname(out) !== ".json"
      ? serializeAgentGuide(context, locale)
      : `${JSON.stringify(context, null, 2)}\n`;
  if (out) {
    checkOutputPath(input, out);
    await checkDestinations(input, [out]);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, contents);
    console.log(`${input} → ${out}`);
  } else {
    process.stdout.write(contents);
  }
}

const [command, ...args] = process.argv.slice(2);
const [input, flag, output] = args;
if (command === "--help" || command === "-h") {
  console.log(help);
} else if (command === "check" && args.length) {
  for (const filename of args) {
    try {
      const source = await readSource(filename);
      if (filename.endsWith(".appearance.json")) {
        compileAppearance(source);
        console.log(`OK  ${filename} (appearance)`);
        continue;
      }
      const flow = filename.endsWith(".module.json")
        ? compileFlow({ version: 1, title: "Module", modules: [JSON.parse(source)] })
        : compileFlow(source);
      console.log(`OK  ${filename} (${summary(flow)})`);
    } catch (error) {
      console.error(`${filename}  ${error.message}`);
      process.exitCode = 1;
    }
  }
} else if (command === "agent" && input && !input.startsWith("-")) {
  let options;
  try {
    options = parseAgentOptions(args.slice(1));
    await agentFile(input, options);
  } catch (error) {
    console.error(`${input}  ${error.message}`);
    process.exitCode = options ? 1 : 2;
  }
} else if (command === "compile" && args.length === 3 && (flag === "-o" || flag === "--out")) {
  try {
    await compileFile(input, output);
  } catch (error) {
    console.error(`${input}  ${error.message}`);
    process.exitCode = 1;
  }
} else {
  console.error(help);
  process.exitCode = 2;
}
