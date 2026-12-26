#!/usr/bin/env node
import { constants } from "node:fs";
import { access, lstat, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import { compileAppearance, compileFlow, serializeFlow } from "../dist/dsl.js";

const help = `HelpfulFlow CLI

Usage
  helpful-flow check <input.flow.json | part.module.json | skin.appearance.json> [...]
  helpful-flow compile <input.flow.json> -o <output.ts|output.mjs|output.json>

Examples
  helpful-flow check flows/purchase.flow.json
  helpful-flow compile flows/purchase.flow.json -o src/generated/purchase.ts`;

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

// Check both outputs before writing either one. Different paths, including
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
      throw new Error("The input, generated module and declaration must be separate files.");
    }
    await access(filename, constants.W_OK);
    files.push(destination);
  }
}

async function compileFile(input, output) {
  const format = extname(output);
  if (![".ts", ".mjs", ".json"].includes(format) || output.endsWith(".d.ts")) {
    throw new Error("Choose a .ts, .mjs or .json output file.");
  }
  if (resolve(input) === resolve(output) || /\.(flow|module|appearance)\.json$/i.test(output)) {
    throw new Error("Keep the generated file separate from source files.");
  }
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
