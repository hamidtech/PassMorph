# Security

PassMorph serves static files. Passwords and user-entered data are processed locally. Random generation uses Web Crypto with rejection sampling. The application puts no user input into URLs, analytics, error messages, or persistent browser storage.

The tool document has a restrictive Content Security Policy with no network connections from the application document and no third-party scripts. Worker source and dictionaries are same-origin assets. An optional analytics tag runs in a sandboxed frame with no same-origin permission. Cloudflare injection features, such as Cloudflare Web Analytics or Zaraz, must stay off for this hostname to preserve the documented behavior.

A browser extension, clipboard manager, or compromised device can still observe what is visible on the device. PassMorph is not a password manager. A strength estimate is not an assurance that a password is secure. Known inputs and predictable transformations are scored conservatively.

Report vulnerabilities through GitHub's private vulnerability reporting when available. Otherwise open a minimal issue asking for a private contact channel. Do not include real passwords, personal information, or sensitive reproduction details in a public report.
