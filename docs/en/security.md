# Report a security issue

Contact the maintainer privately through the [repository’s Security page](https://github.com/iWangJiaxiang/helpful-flow/security). If the private reporting option is missing, open an issue asking how to get in touch. Save the details for the private conversation.

Include your version, browser, steps to reproduce the problem and who it affects. A small example with fictional data helps. Remove tokens, account details, private links and sensitive screenshots before sharing. The maintainer reviews the latest 0.x release first and publishes fixes and upgrade instructions after review.

## Handling workflow data in your app

- People can visit a URL directly, even if you hide its step. Check permissions on the server for every request.
- For maps from users or AI, limit the input size and run `compileFlow` to check fields and IDs. Look up URLs, names and components by ID in your app.
- Limit remote downloads by origin, size and time. Check where redirects lead, too. Reload the map when someone changes accounts or permissions change.
- HelpfulFlow sends no usage analytics. If you track searches in your app, consider recording the selected step ID. Search terms, logs and examples can contain private information.

[File format and validation](DSL.md)
