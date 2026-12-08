# Changelog

Each `v*` tag deploys the docs to [reed.kndwin.dev](https://reed.kndwin.dev) and publishes `@kndwin/reed` to pkg.pr.new. Releases, with install commands, are on [GitHub](https://github.com/kndwin/reed/releases).

## Unreleased

- feat!: `pure-files` now checks private helpers too. Every top-level function in a `*.pure.ts`, `*.pure.map.ts` or `*.pure.predicate.ts` takes one object parameter (`object-input`), and a private helper is named `get…`, `compose…`, `is…`, `has…`, `should…` or `mapXToY` (the new `helper-names` lint). A helper's input may be typed inline; callbacks and nested functions are exempt. Update with `reed add pure-files --force`.
- docs: the landing page's agent pane has a Claude Code, Codex and Gemini CLI select, with their logos, that restyles the terminal, and the hero reads "Conventions as code."

## v0.0.11 — 2026-12-02

- build: Effect 4.2. Effect UI now comes from `effect/ui`, `effect/ui/html` and `effect/ui/kit`, so the `@effect/ui` and `@effect/ui-kit` previews are gone; the `schema-files` rule names `effect/ui` instead of `@effect/ui`
- docs: the landing page replays an agent session on the todo example: its first try adds a file of no kind and a service that queries the database, `reed check` names both, and the fix passes. It plays by itself in a terminal-style agent pane, applying each edit as a diff and popping up the failed check; hovering or focusing a step replays it. Files sit in a collapsible tree (Weft's File Tree), with the code in the middle
- docs: an Examples tab: real workspaces for an effect-ui client, a server with services and repos, and a DDD server, in a file explorer where clicking a file shows its code. CI checks them with `reed check` and `reed test`
- docs: a File kinds page, on the closed set of kinds every source file belongs to and why it matters
- build: a `v*` tag must match every package's `version`, or the release stops before publishing
- build: Renovate config with grouped updates, and an `AGENTS.md` (read by `CLAUDE.md`) for coding agents
- build: `@kndwin/reed` has a README, homepage and repository, and is at 0.0.9
- docs: `pnpm docs` serves at :5180, like Weft's and Warp's
- build: pnpm 11, Node 24 in CI, and the same TypeScript, oxlint and oxfmt settings as Weft and Warp
- ci: PR titles and pushed commits are checked against Conventional Commits, and `pnpm run ci` runs the rule tests
- ci: each `v*` tag creates a GitHub release with the install command
- docs: unknown addresses get a real 404 page, and old addresses redirect with a 301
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
