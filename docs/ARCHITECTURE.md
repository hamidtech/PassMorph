# Architecture

## Goals

PassMorph is a local-first static web application. The product must remain useful without a PassMorph application server, database, user account, or remote AI service.

## Runtime model

~~~text
Browser
  ├── React presentation layer
  ├── Local application state
  ├── Password core (framework-independent TypeScript)
  └── Web Crypto API
        |
        └── No password-bearing network request

Cloudflare Workers Static Assets
  └── Serves the built static application
~~~

## Layers

### Presentation

React components own user interaction, accessibility, responsive layout, and theme selection. UI state may contain a generated password while the page is open, but secret values must not be persisted.

### Core

The `src/lib` directory contains framework-independent logic. Core functions should accept explicit inputs and return deterministic or cryptographically random outputs as appropriate. Keep UI concerns out of this layer.

### Hosting

Vite produces static assets in `dist/`. Wrangler deploys those assets to Cloudflare Workers Static Assets. No API route or database binding is configured in the initial architecture.

## Theme behavior

The application supports Light and Dark themes. A saved user preference takes precedence; otherwise the system preference is used. Theme preference is not secret data and may be stored locally.

## Security boundary

A generated password may be displayed and copied by an explicit user action. It must not be placed in a URL, sent to analytics, logged, or written to persistent storage. Any future remote integration must be reviewed against this boundary before implementation.

## Planned modules

- Password Generator: implemented in the bootstrap.
- Pattern Lab: planned; transformations must be clearly distinguished from cryptographically random password generation.
- Password Analyzer: planned; analysis runs locally and must explain limitations of any strength estimate.
- Security Center: planned; outbound links only unless a separate privacy review approves more.
