# Changelog

Each `v*` tag deploys the docs to [reed.kndwin.dev](https://reed.kndwin.dev) and publishes `@kndwin/reed` to pkg.pr.new.

## Unreleased

- ci: format, typecheck, rules, tests and the docs build run on every pull request and push to `main`
- ci: each `v*` tag publishes `@kndwin/reed` to pkg.pr.new, so other repos can install it
- docs: each page is prerendered with its own title, description and canonical address, plus a `sitemap.xml`
- docs: light or dark follows the system until you pick one
- docs: links to Weft and Warp in the sidebar
- chore: MIT licence and this changelog

## v0.0.7 — 2026-12-01

- feat(docs): rules grouped by category, and rule sources that read well

## v0.0.5 — 2026-12-01

- docs: every page as Markdown, `llms.txt`, Copy page, and link previews
- feat(cli): `reed docs`, the rules as a handbook

## v0.0.4 — 2026-12-01

- docs: the site is laid out like Weft's and Warp's

## v0.0.3 — 2026-12-01

- feat(docs): a landing page that's the hero and one code block

## v0.0.2 — 2026-12-01

- feat(docs): a landing page like Warp's

## v0.0.1 — 2026-12-01

- feat: conventions as code: `+reed/` folders, `reed.config.ts`, `reed add` and a dev explorer
- feat: apps/docs, built with Weft, with a page for every rule
