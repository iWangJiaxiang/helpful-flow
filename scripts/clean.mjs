import { rm } from "node:fs/promises";

// Only remove the generated library directory. Never publish stale modules after renames.
await rm(new URL("../dist/", import.meta.url), { recursive: true, force: true });
