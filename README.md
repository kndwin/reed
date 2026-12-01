# rule

Conventions as code. A convention is one `*.rule.ts` file in a `+rule/` folder: it describes itself, declares the
file kinds it introduces, and lists the lints that enforce it. The same object drives oxlint, ast-grep, vitest and a
dev-server explorer.

```ts
// +rule/pure-files/pure-files.rule.ts
export const PureFileKind = RuleFileKind.make({
  suffix: ".pure.ts",
  pure: true,
  tested: "colocated",
  exports: { functions: /^(get|compose)[A-Z]/, expected: "get… or compose…" }
})

export const NoAmbientLint = RuleLint.make({ id: "no-ambient", message: "…", check: ({ kind, report }) => ({ … }) })
export const ColocatedTestLint = RuleLint.make({ id: "colocated-test", message: "…", tree: ({ files, kindOf }) => … })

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
  linting: [NoAmbientLint, ColocatedTestLint]
})
```

## Pieces

| module             | what it makes                                                                          |
| :----------------- | :------------------------------------------------------------------------------------- |
| `RuleConfig`       | `rule.config.ts`: the workspace's structural assumptions (roots, layout, naming, …)    |
| `Rule`             | one convention: `id`, `description`, `fileKinds`, `appliesTo`, `linting`              |
| `RuleDescription`  | the rule's description as data: `title`, `summary`, `points`, `table`, `sections`     |
| `RuleExample`      | a `code` sample (or a `files` tree); `flags: SomeLint` makes it a bad example          |
| `RuleFileKind`     | a file kind: `suffix` or `name`, `pure`, `test`, `tested`, `exports` naming            |
| `RuleLint`         | `builtin` (an oxlint rule), `pattern` (ast-grep), `check` (AST visitor), `tree` (files) |

A file kind is declared once, by the rule that introduces it. Generic rules read it: `function-names` checks names
against `kind.exports`, `pure-files/no-ambient` runs on any `pure: true` kind, and `config/file-kind` rejects files
of no declared kind. A `+rule/` folder applies to its own subtree, and a nested folder's kind wins over a parent's.

## rule.config.ts

```ts
export default RuleConfig.make({
  workspace: { roots: ["packages/*", "apps/*"], sourceDirs: ["src", "test"], ignore: ["**/*.generated.ts"] },
  layout: { src: ["main.ts", "feature/<name>/**", "platform/<name>/**"], features: { isolated: true }, naming: "kebab-case" },
  fileKinds: { strict: true, conflicts: "nested-wins" },
  rules: { examples: "every-lint-flagged" }
})
```

The config only states assumptions. It never lists rules: rules are files in `+rule/`, found where they are.
The assumptions run as the built-in `config` rule (`config/layout`, `config/naming`, `config/file-kind`,
`config/feature-isolation`).

## CLI

```bash
rule add                          # list the registry
rule add pure-files no-ternary    # copy rules into +rule/ (or --to apps/web)
rule check                        # run every rule over the workspace
rule dev                          # the explorer: every rule, where it applies, what it finds
```

`rule add` copies source, like shadcn: the rule is yours to edit afterwards.

## Hooking into existing tools

```ts
// oxlint.config.ts: check lints run as a JS plugin, builtins as scoped overrides
export default defineConfig(await RuleOxlint.make(config, { plugins: ["typescript"] }))

// test/rules.test.ts: every example, and every lint covered by a bad example
await RuleVitest.runRuleTests()

// vite.config.ts: the explorer inside an app's dev server, at /__rule/
plugins: [RuleVite.make()]
```

## The playground: apps/example-todo

A todo app the rules run over, so you can watch them work on real code:

- `server-effect`: an Effect `HttpApi` over an in-memory store. It exports the API contract (`todo.http-api.ts`).
- `client-effect-ui`: an `@effect/ui` component split into parts (`.component`, `.update`, `.view`, `.command`,
  `.query`, `.schema`), calling the server through `HttpApiClient`.
- `apps/example-todo/+rule/`: rules that only apply here, for the file kinds this app adds: `component-parts`,
  `http-api-files` and `service-files`. Everything else comes from the root `+rule/`.

```bash
pnpm todo:server     # http://localhost:3000
pnpm todo:client     # http://localhost:5173, proxies /api to the server
pnpm dev             # the rule explorer, http://localhost:5199
```

Break something in the app (a ternary in `todo-list.view.ts`, a value import of the component in
`todo-list.update.ts`, a file named `todoList.ts`) and the explorer shows which rule caught it.

## Try it

```bash
pnpm install
pnpm run ci          # format, typecheck, rule check, tests
```

This repo lints itself and the playground with the registry's rules plus local ones: `+rule/client-files/` at the
root and `apps/example-todo/+rule/`.

## Next

- `apps/docs`: a site that explains the rule architecture.
- `rule docs`: a dev server that shows the rules of the repo it runs in.
