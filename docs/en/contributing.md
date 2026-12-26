# Contributing

Tell us where you started, which step you wanted to reach and what happened. For example, “On the review page I searched for stock and pressed Enter. I was still on the review page.” Use fictional accounts and orders in examples.

## Work locally

1. With Node 24 and npm 11, run `npm ci` and then `npm run storybook`.
2. Find the closest example in `stories/`. Try to reproduce the problem with the existing data, labels and styles. Keep product-specific routes, permissions and icons in the app.
3. Use strict TypeScript, two spaces, descriptive names and named exports. Update English and Chinese text together. For changes to public props, update the [API reference](API.md) and examples.
4. Run `npm run check`. For UI changes, also build the demos and Storybook. Mention the devices, languages, themes and input methods you tried.
5. Read [Build and release](release.md) before opening a pull request. For a fix, include a small example that shows the problem. If you want to change an existing API, discuss how current users would migrate first.

Keep discussions respectful and use examples to explain the impact. Report [security issues](security.md) privately.
