# PassMorph

**Privacy-first password tools. Your secrets stay in your browser.**

PassMorph is an open-source password workbench for generating strong passwords, exploring transformations, and understanding password strength. It is designed around a simple boundary: secrets are processed on the user's device, not uploaded to a PassMorph server.

> Current status: early bootstrap. The first usable feature is the client-side password generator. Pattern Lab and Password Analyzer are planned, not yet implemented.

## Product direction

- **Password Generator:** cryptographically secure random passwords and configurable character sets.
- **Pattern Lab:** explainable transformations and custom rules. This is a convenience and exploration tool, not a substitute for random password generation.
- **Password Analyzer:** local estimation of password strength and pattern weaknesses.
- **Security Center:** educational resources and links to independent breach-checking services. PassMorph will not submit user-entered passwords to those services.

## Privacy and security principles

- Password generation runs in the browser using the Web Crypto API.
- Passwords and source strings must never be sent to a PassMorph backend.
- Secrets must not be written to local storage, session storage, cookies, URLs, analytics, logs, or crash reports.
- The application does not require an account or a database.
- Theme preference is a non-secret UI setting and may be stored locally.
- No external AI service is used to process secrets.
- Production deployment must use HTTPS.

These are product requirements, not a claim that the application has completed an independent security audit. See [Security Policy](SECURITY.md).

## Technology

- React + TypeScript
- Vite for development and static builds
- Web Crypto API for random generation
- Cloudflare Workers Static Assets for hosting
- GitHub Actions for validation and deployment

The app is intentionally static-first. A backend is not required for the core product.

## Local development

Requirements: Node.js 22 or newer and npm.

~~~bash
git clone https://github.com/hamidtech/PassMorph.git
cd PassMorph
npm install
npm run dev
~~~

Run validation:

~~~bash
npm run typecheck
npm test
npm run build
~~~

Preview the production build:

~~~bash
npm run preview
~~~

## Cloudflare deployment

The repository includes `wrangler.jsonc`. The build output is `dist/`, served as Cloudflare Worker static assets.

For GitHub Actions deployment, configure these repository secrets:

- `CLOUDFLARE_API_TOKEN`: a scoped token with permission to deploy Workers.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID.

The deployment workflow builds the app and runs Wrangler on pushes to `main` or by manual dispatch. Do not add credentials to source files or commit local `.dev.vars`.

The initial production worker name is `passmorph`. A temporary subdomain and DNS route will be configured separately after the Cloudflare account and target zone are confirmed. No paid custom domain is required for the initial release.

## Repository structure

~~~text
.
├── .github/workflows/   # CI and Cloudflare deployment
├── docs/                # Architecture and security notes
├── public/              # Static public assets
├── src/
│   ├── lib/             # Framework-independent core logic
│   ├── App.tsx          # Application shell
│   ├── main.tsx         # Browser entry point
│   └── styles.css       # Design tokens and responsive UI
├── wrangler.jsonc
└── vite.config.ts
~~~

## Contribution

1. Open an issue describing the proposed change.
2. Work on a focused feature branch.
3. Add or update tests for core logic.
4. Run type-check, tests, and production build.
5. Open a pull request with scope, validation results, and security implications.

Do not merge changes to `main` without maintainer approval.

## License

Apache License 2.0. See [LICENSE](LICENSE).

---

PassMorph is an independent open-source project. Password generation is a security-sensitive function; review the implementation and your own threat model before relying on it for critical accounts.