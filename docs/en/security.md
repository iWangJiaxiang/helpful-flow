# Report a security issue

Use the [repository Security page](https://github.com/iWangJiaxiang/helpful-flow/security) to contact the maintainer privately. If private reporting is unavailable, ask for a private contact channel without disclosing the issue publicly. Keep credentials, private links, screenshots with business data and account details out of issues.

Include the affected version, environment, minimal reproduction using fictional data, likely impact and any mitigation. The maintainer prioritizes the latest 0.x release and documents fixes and upgrade paths after review.

## Application boundaries

- HelpfulFlow presents destinations. Independently authorize each request and action on the server.
- Limit graph size and text length. Validate IDs and resolve them against a trusted map of links and components. An allowed URL scheme cannot establish trust in a domain.
- Keep secrets out of labels, aliases, logs and examples. The component sends no business data. The host controls analytics.
- Fetch remote documents only from trusted URLs. Limit origin, duration and response size. Refresh cached configuration after access changes.
- Compile user or AI content before mapping approved IDs to trusted routes and text. Check for redirects in the host as well. See [workflow validation](DSL.md).
