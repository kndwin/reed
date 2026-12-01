# rule

Conventions as code. A convention is one `*.rule.ts` file in a `+rule/` folder: it describes itself, declares the
file kinds it introduces, and lists the lints that enforce it. The same object drives oxlint, ast-grep, vitest, the
generated `.md` docs and a dev-server explorer.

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
| `RuleDescription`  | the doc as structured data: `title`, `summary`, `points`, `table`, `sections`         |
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
  rules: { examples: "every-lint-flagged", docs: true }
})
```

The config only states assumptions. It never lists rules: rules are files in `+rule/`, found where they are.
The assumptions run as the built-in `config` rule (`config/layout`, `config/naming`, `config/file-kind`,
`config/feature-isolation`) and are documented in the generated `+rule/config/config.md`.

## CLI

```bash
rule add                          # list the registry
rule add pure-files no-ternary    # copy rules into +rule/ (or --to apps/web) and generate their docs
rule check                        # run every rule over the workspace
rule docs [--check]               # write +rule/<id>/<id>.md from each rule
rule dev                          # the explorer: every rule, where it applies, what it finds
```

`rule add` copies source, like shadcn: the rule is yours to edit afterwards.

## Hooking into existing tools

```ts
// oxlint.config.ts: check lints run as a JS plugin, builtins as scoped overrides
export default defineConfig(await RuleOxlint.make(config, { plugins: ["typescript"] }))

// test/rules.test.ts: every example, every lint covered, docs fresh
await RuleVitest.runRuleTests()

// vite.config.ts: the explorer inside an app's dev server, at /__rule/
plugins: [RuleVite.make()]
```

## Try it

```bash
pnpm install
pnpm run ci                               # format, typecheck, rule check, tests, docs --check
cd examples/basic && pnpm rule check      # five planted findings
cd examples/basic && pnpm rule dev        # http://localhost:5199
```

This repo lints itself with the registry's rules plus one local rule, `+rule/client-files/`.
