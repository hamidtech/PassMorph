# Product Roadmap

This roadmap separates implemented behavior from planned capabilities.

## Phase 0 — Foundation

- [x] Public repository and Apache 2.0 license
- [x] React + TypeScript + Vite application shell
- [x] Light and Dark themes
- [x] Browser-local password generator using Web Crypto
- [x] CI validation and Cloudflare deployment workflow
- [ ] First deployment to the temporary subdomain
- [ ] Manual browser QA and accessibility review

## Phase 1 — Generator

- [x] Length control
- [x] Lowercase, uppercase, numbers, and symbols
- [x] Exclude ambiguous characters
- [x] Guarantee at least one character from each selected group
- [x] Copy to clipboard
- [ ] Generate multiple passwords
- [ ] Passphrase generation
- [ ] Custom character sets and presets

## Phase 2 — Pattern Lab

- [ ] Transformation catalog
- [ ] Explainable transformation rules
- [ ] Optional service label used only locally
- [ ] Custom rule builder
- [ ] Warnings that predictable transformations do not create equivalent entropy

## Phase 3 — Password Analyzer

- [ ] Select and audit a maintained local estimator
- [ ] Detect common words, sequences, repetitions, and substitutions
- [ ] Explain score drivers and uncertainty
- [ ] Ensure analysis inputs never leave the browser

## Phase 4 — Security Center

- [ ] Independent breach-checking resource directory
- [ ] Outbound links only; do not submit user input
- [ ] Privacy and DevTools transparency guide
- [ ] Security and privacy documentation review

## Release readiness

- [ ] Responsive QA across mobile and desktop
- [ ] Keyboard and screen-reader accessibility checks
- [ ] Dependency and build review
- [ ] Network inspection confirming no secret-bearing requests
- [ ] Production deployment verification
- [ ] Release notes and tagged version
