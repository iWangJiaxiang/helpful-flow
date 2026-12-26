import { defineConfig } from "vite";

// The studio and Storybook run entirely in the browser. The npm build uses tsc and
// keeps the client boundaries for consumers of the library in server frameworks.
export default defineConfig({
  build: {
    rolldownOptions: {
      onwarn(warning, warn) {
        if (warning.code === "MODULE_LEVEL_DIRECTIVE" && warning.message.includes("use client")) {
          return;
        }
        warn(warning);
      },
    },
  },
});
