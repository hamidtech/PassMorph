# Security Policy

## Scope

PassMorph is a browser-based password utility. Its security model depends on keeping passwords and user-entered source strings on the user's device.

## Supported versions

The latest version on the default branch is the development baseline. Until the first tagged release, there is no separate supported-version matrix.

## Reporting a vulnerability

Please do not publish exploitable details in a public issue. Contact the maintainer privately through the security reporting option on the GitHub repository. Include affected version or commit, reproduction steps, impact, and any suggested mitigation. Do not include real passwords, tokens, or personal secrets in a report.

## Security requirements

- Use Web Crypto API for random password generation; never use Math.random for secrets.
- Use unbiased random selection when mapping random bytes to character sets.
- Never transmit passwords or source patterns to a server or third party.
- Never persist secrets in browser storage, cookies, URLs, telemetry, logs, or error reports.
- Do not add third-party scripts, fonts, analytics, or SDKs without reviewing their data collection and supply-chain implications.
- Keep dependencies minimal and update them deliberately.
- Deploy over HTTPS and keep deployment credentials in GitHub Actions secrets.
- Keep security-sensitive core logic isolated and covered by automated tests.

## Disclosure

PassMorph has not yet undergone an independent penetration test or formal cryptographic audit. A passing automated test suite does not establish that the application is secure for every threat model.