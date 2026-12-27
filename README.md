<p align="center">
  <img src="tools/assets/logo.svg" alt="" width="96" height="96" />
</p>

<h1 align="center">Reed</h1>

<p align="center">
  Conventions as code: <code>+reed/</code> folders whose rules lint and test themselves.
  <br />
  <a href="https://reed.kndwin.dev"><strong>Docs</strong></a> ·
  <a href="https://reed.kndwin.dev/guide/get-started">Get started</a> ·
  <a href="https://reed.kndwin.dev/guide/file-kinds">File kinds</a> ·
  <a href="https://reed.kndwin.dev/guide/engines">How a check runs</a>
</p>

A reed is the comb on a loom that keeps the warp threads evenly spaced and presses every pass of the weft into
place, and Reed does that job for a codebase.

A convention is one `*.rule.ts` file in a `+reed/` folder: it describes itself, declares the
file kinds it introduces, and lists the lints that enforce it. The same object drives oxlint, ast-grep, vitest and a
dev-server explorer.

Every source file is one of a closed set of **file kinds**, named by its suffix: `cart.pure.ts`, `cart.schema.ts`,
`cart.build.ts`. The kind says what the file may hold (no globals, a colocated test, how its exports are named), and a
file of no declared kind, like `helpers.ts`, fails `reed check`. That is the core of reed: a name tells you, a reviewer
and a coding agent what a file is before anyone opens it. See
[File kinds](https://reed.kndwin.dev/guide/file-kinds).

A rule folder is flat: one file for the rule, and one file per file kind and per lint it uses.

```text
+reed/pure-files/
  pure-files.rule.ts              Rule.make: description, examples, which kinds and lints
  pure.rule-file-kind.ts          RuleFileKind.make({ suffix: ".pure.ts", … })
  pure-map.rule-file-kind.ts      RuleFileKind.make({ suffix: ".pure.map.ts", … })
  no-ambient.rule-lint.ts         RuleLint.make({ id: "no-ambient", check: … })
  colocated-test.rule-lint.ts     RuleLint.make({ id: "colocated-test", tree: … })
```

```ts
// +reed/pure-files/no-ambient.rule-lint.ts
export const NoAmbientLint = RuleLint.make({ id: "no-ambient", message: "…", check: ({ kind, report }) => ({ … }) })

// +reed/pure-files/pure-files.rule.ts
import { PureFileKind } from "./pure.rule-file-kind.ts"
import { NoAmbientLint } from "./no-ambient.rule-lint.ts"

export const PureFilesRule = Rule.make({
  id: "pure-files",
  description: RuleDescription.make({
    title: "Pure files",
    summary: "`*.pure.ts` files hold plain functions: no effects, no globals, no state.",
    examples: [
      RuleExample.make({ file: "packages/x/src/feature/cart/cart.pure.ts", code: `export const getTotal = …` }),
      RuleExample.make({ title: "reads a global", code: `export const getWidth = () => window.innerWidth`, flags: NoAmbientLint })
    ]
  }),
  fileKinds: [PureFileKind],
  linting: [NoAmbientLint]
})
```

The layout is checked (`config/rule-files`): each `*.rule-file-kind.ts` and `*.rule-lint.ts` exports exactly one
value, named after its file (`pure-map` for `.pure.map.ts`, the lint's `id` for a lint), and a rule may only use
kinds and lints declared in those files. Since kinds and lints are plain imports, another rule can reuse them.

Reed sits beside [Weft](https://github.com/kndwin/weft), a themeable design system;
[Warp](https://github.com/kndwin/warp), an Effect-native sync engine; [Will](https://github.com/kndwin/will),
commands, events and reactions; and [Plan](https://plan.kndwin.dev), a language for specifying an app on them before
it is built.

## Install

Reed isn't on npm yet. Each `v*` release is published to [pkg.pr.new](https://pkg.pr.new), addressed by the release's commit:

```bash
pnpm add -D https://pkg.pr.new/kndwin/reed/@kndwin/reed@<commit>
pnpm reed add pure-files no-ternary
```

Each [GitHub release](https://github.com/kndwin/reed/releases) lists the command for that version.

## Modules

| module            | what it makes                                                                           |
| :---------------- | :-------------------------------------------------------------------------------------- |
| `ReedConfig`      | `reed.config.ts`: the workspace's structural assumptions (roots, layout, naming, …)     |
| `Rule`            | one convention: `id`, `description`, `fileKinds`, `appliesTo`, `linting`                |
| `RuleDescription` | the rule's description as data: `title`, `summary`, `points`, `table`, `sections`       |
| `RuleExample`     | a `code` sample (or a `files` tree); `flags: SomeLint` makes it a bad example           |
| `RuleFileKind`    | a file kind: `suffix` or `name`, `pure`, `test`, `tested`, `exports` naming             |
| `RuleLint`        | `builtin` (an oxlint rule), `pattern` (ast-grep), `check` (AST visitor), `tree` (files) |

A file kind is declared once, by the rule that introduces it. Generic rules read it: `function-names` checks names
against `kind.exports`, `pure-files/no-ambient` runs on any `pure: true` kind, and `config/file-kind` rejects files
of no declared kind. A `+reed/` folder applies to its own subtree, and a nested folder's kind wins over a parent's.

## reed.config.ts

```ts
export default ReedConfig.make({
  workspace: { roots: ["packages/*", "apps/*"], sourceDirs: ["src", "test"], ignore: ["**/*.generated.ts"] },
  layout: {
    src: ["main.ts", "feature/<name>/**", "platform/<name>/**"],
    features: { isolated: true },
    naming: "kebab-case"
  },
  fileKinds: { strict: true, conflicts: "nested-wins" },
  rules: { examples: "every-lint-flagged" }
})
```

`workspace.include` adds files outside the source dirs, such as `["**/*.config.ts"]`. They need a declared kind like
any source file, and every rule that applies runs on them; the layout and naming checks skip them.

The config only states assumptions. It never lists rules: rules are files in `+reed/`, found where they are.
The assumptions run as the built-in `config` rule (`config/layout`, `config/naming`, `config/file-kind`,
`config/feature-isolation`).

## CLI

```bash
reed add                          # list the registry
reed add pure-files no-ternary    # copy rule folders into +reed/ (--to apps/web, --force to replace)
reed check                        # run every rule over the workspace
reed test                         # run every rule's examples; each lint needs a bad example it flags
reed dev [--port 5199]            # the explorer: every rule, where it applies, what it finds
reed docs [--port 5200]           # your rules as a handbook (--out site writes static HTML)
reed --help
```

The CLI is built with Effect's `effect/cli`. `reed add` copies source, like shadcn: the rule is yours to edit
afterwards.

## Hooking into existing tools

```ts
// oxlint.config.ts: check lints run as a JS plugin, builtins as scoped overrides
export default defineConfig(await ReedOxlint.make(config, { plugins: ["typescript"] }))

// or, without the CLI's `reed test`: every example as a vitest test
await ReedVitest.runRuleTests()

// vite.config.ts: the explorer inside an app's dev server, at /__reed/
plugins: [ReedVite.make()]
```

## Apps

| app                                  | what it is                                                                                                            |
| :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------- |
| `apps/docs`                          | the docs at [reed.kndwin.dev](https://reed.kndwin.dev): effect-ui, styled with [weft](https://github.com/kndwin/weft) |
| `apps/example-todo/server-effect`    | an Effect `HttpApi` over an in-memory store; it exports the API contract (`todo.http-api.ts`)                         |
| `apps/example-todo/client-effect-ui` | an Effect UI (`effect/ui`) component split into parts, calling the server through `HttpApiClient`                     |

The todo app is a playground the rules run over, so you can watch them work on real code. Its own
`apps/example-todo/+reed/` adds rules for the file kinds it introduces (`http-api-files` and `service-files`);
everything else, `component-parts` included, comes from the root `+reed/`.

```bash
pnpm todo:server     # http://localhost:3000
pnpm todo:client     # http://localhost:5173, proxies /api to the server
```

Break something in the app (a ternary in `todo-list.view.ts`, a value import of the component in
`todo-list.update.ts`, a file named `todoList.ts`) and the explorer (`pnpm reed dev`) shows which rule caught it.

The docs' guide pages are hand-written, but every code sample on them is the real file, imported with `?raw`. Every
rule gets a page built from the `Rule` value itself: its description, file kinds, lints, examples marked pass or
flagged, and its source files in tabs. The docs are checked by the same rules as everything else, plus
`apps/docs/+reed/weft-files/` for the kinds Weft adds. The components `weft add` copied into `src/components/ui` are
Weft's, so `reed.config.ts` ignores them.

## Develop

Scripts run on Bun, which is installed as a dev dependency.

```bash
pnpm install
pnpm docs            # the docs, at http://localhost:5180
pnpm reed dev        # browse the rules, where they apply and what they find
pnpm run ci          # format, lint, typecheck, tests, rule tests and build
```

- Conventions are Reed rules, and this repo checks itself with them: the registry's rules plus local ones
  (`client-files` and `component-parts` in the root `+reed/`, and the `+reed/` folders in `apps/example-todo` and
  `apps/docs`). `pnpm lint` runs the lints through oxlint (`ReedOxlint`) and `reed check`, and `pnpm test:rules`
  runs every rule's examples (`reed test`).
- The docs are laid out like Weft's and Warp's: the introduction is `/`, and every other page is at
  `/<area>/<page>`. Guide comes first, split into Start, Concepts and Tooling, and Reference comes last.
- Commits and PR titles follow [Conventional Commits](https://www.conventionalcommits.org/), checked by a pre-push
  hook and in CI.
- To release, set every package's `version`, then push a `v<version>` tag; the release fails if they don't match.
  The tag runs CI and deploys the docs to Cloudflare with Alchemy. That needs the `CLOUDFLARE_API_TOKEN`
  and `CLOUDFLARE_ACCOUNT_ID` secrets, and the `kndwin.dev` zone in that account.
- Pushing a `v*` tag also publishes `@kndwin/reed` to pkg.pr.new and adds the install command to the GitHub release.
- [Renovate](https://docs.renovatebot.com) opens grouped dependency updates on Mondays (`.github/renovate.json`).
- [AGENTS.md](AGENTS.md) sums up the layout and conventions for coding agents.
- [CHANGELOG.md](CHANGELOG.md) lists every release.

## License

[MIT](LICENSE)
