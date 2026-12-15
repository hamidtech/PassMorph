# PassMorph

PassMorph is a free, open-source workbench for generating passwords, exploring predictable transformations, and checking password strength. All three tools run in the browser.

## Tools

- **Generator** creates random passwords, passphrases, and PINs with Web Crypto. Configure character sets, minimums, exclusions, word count, separators, or PIN length. Reveal, copy, or clear results. Optional history stays in page memory.
- **Pattern Lab** applies selected case changes, number and symbol substitutions, service names, and custom rules or templates. It limits and deduplicates variants before scoring them with known inputs. For an account credential, choose the random generator.
- **Analyzer** uses zxcvbn-ts in a local Web Worker. Its score and guessing times are estimates under the stated attacker assumptions.
- **Security Center** links to independent breach information providers. **Privacy** explains how to inspect network activity and browser storage yourself.

![PassMorph generator in light theme](docs/screenshots/generator.jpg)

![Pattern Lab in dark theme](docs/screenshots/pattern-lab.jpg)

## Development

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright starts the local Wrangler static server and checks the built site. To test an existing deployment, set `PASSMORPH_TEST_URL`. For the isolated analytics test build, set `VITE_GA_MEASUREMENT_ID=G-PMTEST123` before building. The test intercepts the tag, so the fixture makes no GA calls.

## How the generators work

The random generators reject out-of-range Web Crypto draws to avoid modulo bias. The password generator fills required character categories before securely shuffling. Passphrases independently sample words from the 2,048-entry English BIP39 word list provided by the MIT-licensed `@scure/bip39` package. PassMorph uses the words for passwords. Cryptocurrency recovery phrases require a dedicated wallet tool.

The Pattern Lab combines at most two rules per candidate, with a bounded candidate pool. Custom replacements are literal, and the template accepts `{base}` and optional `{service}` placeholders. Derived suggestions get a conservative strength ceiling because their source and transformations may be guessable.

## Project documentation

- [Architecture](ARCHITECTURE.md)
- [Privacy](PRIVACY.md)
- [Security](SECURITY.md)
- [Cloudflare deployment, Analytics, and Search Console](DEPLOYMENT.md)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

PassMorph was created by **Hamid Jamali**. It is available under the [Apache License 2.0](LICENSE), which allows use, modification, and redistribution, including commercial use. When redistributing the project or derivatives, retain the applicable attribution from [NOTICE](NOTICE) and follow Section 4 of the license.
