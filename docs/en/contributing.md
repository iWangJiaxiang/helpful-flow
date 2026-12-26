# Contributing

Describe the smallest real task that exposes a problem. Include the starting page, the step you expected to reach and what happened instead. Use fictional examples for accounts and private data.

## Work locally

1. With Node 24 and npm 11, run `npm ci` and `npm run storybook`.
2. Find the closest existing story. Reuse the data model, labels and part styles. Keep product-specific routing, permissions and icon dependencies in the host.
3. Use strict TypeScript, two spaces, descriptive names and named exports. Update English and Chinese labels together. Document public changes in the [API reference](API.md) and related examples.
4. Run `npm run check`. For UI changes, also build the demos and Storybook. Record the devices, languages, appearance settings and input methods you tested. Include a small reproduction for fixes.
5. Review [build and release](release.md) before opening a pull request. Describe compatibility and migration impact. Discuss replacements before changing existing APIs.

Keep feedback specific and respectful. Report [security concerns](security.md) privately.
