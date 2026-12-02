import type { Page } from "../../platform/content/content.schema.ts"
import { layoutsPage } from "./layouts.constant.ts"

const root = "../../../../../"

const sources: Record<string, string> = import.meta.glob(
  [
    "../../../../../reed.config.ts",
    "../../../../../oxlint.config.ts",
    "../../../../../packages/reed/test/rules.test.ts",
    "../../../../../packages/reed/registry/*/*.ts",
    "../../../../../apps/docs/+reed/*/*.ts"
  ],
  { eager: true, query: "?raw", import: "default" }
)

const oxlintConfigSource = sources[`${root}oxlint.config.ts`] ?? ""
const ruleTestsSource = sources[`${root}packages/reed/test/rules.test.ts`] ?? ""
const noTernaryRuleSource = sources[`${root}packages/reed/registry/no-ternary/no-ternary.rule.ts`] ?? ""
const useMatchLintSource = sources[`${root}packages/reed/registry/no-ternary/use-match.rule-lint.ts`] ?? ""
const anyCommentLintSource = sources[`${root}packages/reed/registry/no-comments/any-comment.rule-lint.ts`] ?? ""
const prefixLintSource = sources[`${root}packages/reed/registry/function-names/prefix.rule-lint.ts`] ?? ""
const colocatedTestLintSource = sources[`${root}packages/reed/registry/pure-files/colocated-test.rule-lint.ts`] ?? ""
const pureKindSource = sources[`${root}packages/reed/registry/pure-files/pure.rule-file-kind.ts`] ?? ""
const pureFilesRuleSource = sources[`${root}packages/reed/registry/pure-files/pure-files.rule.ts`] ?? ""
const routeKindSource =
  Object.entries(sources).find(([path]) => path.endsWith("+reed/weft-files/route.rule-file-kind.ts"))?.[1] ?? ""
const noAmbientLintSource = sources[`${root}packages/reed/registry/pure-files/no-ambient.rule-lint.ts`] ?? ""

const overview: Page = {
  id: "introduction",
  area: "Guide",
  section: "Start",
  title: "Introduction",
  lead: "reed turns a codebase's conventions into code: `+reed/<id>/` folders whose rules lint and test themselves.",
  hero: {
    name: "reed",
    tagline: "Conventions as code.",
    actions: [
      { label: "Get started", area: "Guide", id: "get-started", primary: true },
      { label: "Browse the rules", area: "Rules", id: "all", primary: false }
    ]
  },
  intro: [
    {
      _tag: "Code",
      language: "ts",
      code: `// +reed/no-ternary/use-match.rule-lint.ts
export const NoTernaryLint = RuleLint.make({
  id: "use-match",
  message: "No ternaries. Branch with Match from effect.",
  builtin: "no-ternary"
})

// +reed/no-ternary/no-ternary.rule.ts
export const NoTernaryRule = Rule.make({
  id: "no-ternary",
  description: RuleDescription.make({
    title: "No ternaries",
    summary: "Every branch that produces a value goes through \`Match\`.",
    examples: [
      RuleExample.make({
        title: "a Match",
        code: \`const label = Match.value(done).pipe(…)\`
      }),
      RuleExample.make({
        title: "a ternary",
        code: \`const label = done ? "Done" : "Todo"\`,
        flags: NoTernaryLint
      })
    ]
  }),
  linting: [NoTernaryLint]
})

// $ reed check
// src/todo.pure.ts:3  no-ternary/use-match
//   No ternaries. Branch with Match from effect.`
    }
  ],
  sections: []
}

const fileKinds: Page = {
  id: "file-kinds",
  area: "Guide",
  section: "Concepts",
  title: "File kinds",
  lead: "Every source file is one of a closed set of kinds, named by its suffix. The kind says what the file may hold, and a file of no declared kind fails the check.",
  intro: [
    {
      _tag: "Code",
      language: "plain",
      title: "src/feature/cart/",
      code: `cart.schema.ts         schema    Effect Schemas and tagged errors
cart.constant.ts       constant  values that never change
cart.pure.ts           pure      plain functions: no effects, no globals
cart.pure.test.ts      test      cart.pure.ts's colocated test
cart.build.ts          build     the side effects: disk, network, processes
helpers.ts             ✗         config/file-kind: unknown file kind`
    },
    {
      _tag: "Text",
      text: "This is the idea the rest of reed is built on. Most linters look at what's inside a file and have to guess what the file is for. reed asks the name first, and the name is a promise the other rules hold the file to."
    }
  ],
  sections: [
    {
      heading: "Why a closed set",
      blocks: [
        {
          _tag: "Text",
          text: "With `fileKinds.strict`, the default, the kinds your rules declare are the only kinds of file the repo can have. That list is the repo's whole vocabulary, and it is short enough to learn in an afternoon."
        },
        {
          _tag: "List",
          items: [
            "A name tells you what's inside. `cart.pure.ts` has no effects and a test beside it, and you know that without opening it. So does a reviewer, and so does a coding agent.",
            "There's no file for things that don't fit. A `helpers.ts` or `utils.ts` is an unknown kind, so code has to go where its kind says: a `*.pure.ts` if it's logic, a `*.constant.ts` if it's data.",
            "New shapes of code are decided once. When something really doesn't fit, someone declares a new kind in a rule, with a description and examples, and it's reviewed like any other change. It doesn't just drift in.",
            'Rules get sharper. A lint can say "no globals in pure files" or "exports of a schema file end in `Schema`" because it knows each file\'s kind. It doesn\'t have to guess from paths or contents.',
            "Nothing is missed. Every source file is accounted for by some kind, so every file is under some rule."
          ]
        },
        {
          _tag: "Notice",
          text: "Name-pattern linters check that a file name fits a pattern, but the name means nothing to the rest of the toolchain. In reed the kind is something other rules read: it decides which rules apply and how the lints judge the file."
        }
      ]
    },
    {
      heading: "An unknown file fails the check",
      blocks: [
        {
          _tag: "Code",
          language: "shell",
          code: `$ pnpm reed check
src/feature/cart/helpers.ts  config/file-kind
  Unknown file kind: rename it to a declared kind, or declare one with RuleFileKind.make
  in a rule. See reed.config.ts.
src/feature/cart/cart.pure.ts  pure-files/colocated-test
  Add a colocated test next to this file (x.pure.ts → x.pure.test.ts, x.pure.map.ts →
  x.pure.map.test.ts). See +reed/pure-files/pure-files.rule.ts.`
        },
        {
          _tag: "Text",
          text: "There are two ways to fix it, and both are deliberate: rename the file to a kind that fits, or declare a new kind. Adopting reed in a repo with history? Set `fileKinds: { strict: false }` while you rename, and turn it back on when the list of unknown files is empty."
        }
      ]
    },
    {
      heading: "What a kind carries",
      blocks: [
        {
          _tag: "Text",
          text: "A kind is one `RuleFileKind.make` in its own `<stem>.rule-file-kind.ts`. Besides its suffix, it can carry promises that the registry's lints enforce."
        },
        {
          _tag: "Code",
          language: "ts",
          title: "packages/reed/registry/pure-files/pure.rule-file-kind.ts",
          code: pureKindSource
        },
        {
          _tag: "Table",
          head: ["field", "promises", "held by"],
          rows: [
            ["`suffix`", "the file name ends in it: `.pure.ts`, `.schema.ts`", "`config/file-kind`"],
            ["`name`", "instead of a suffix, an exact file name, such as `main.ts`", "`config/file-kind`"],
            ["`pure: true`", "no globals: `window`, `process`, `fetch`, `console`…", "`pure-files/no-ambient`"],
            [
              '`tested: "colocated"`',
              "a test beside it: `x.pure.ts` → `x.pure.test.ts`",
              "`pure-files/colocated-test`"
            ],
            [
              "`test: true`",
              "it's a test, written as `// Arrange`, `// Act`, `// Assert`",
              "`test-files/arrange-act-assert`"
            ],
            ["`exports`", "what its exports are named, as regexes and a readable `expected`", "`function-names/prefix`"]
          ]
        }
      ]
    },
    {
      heading: "How a file gets its kind",
      blocks: [
        {
          _tag: "List",
          items: [
            "The longest match wins: `todo.pure.map.ts` is a `*.pure.map.ts`, not a `*.pure.ts`.",
            "Kinds come from the rules in scope. A kind declared in `apps/docs/+reed/` exists only under `apps/docs/`, so an app can have kinds the rest of the repo doesn't.",
            'If a nested rule declares a suffix that a parent rule also declares, the nested one wins (`fileKinds.conflicts: "nested-wins"`). An app can redefine what a `*.view.ts` promises.',
            "Entry files are kinds too: `fileKinds.entries` names them, `main.ts` and `main.tsx` by default.",
            "A kind with a `name` matches that file exactly, and kebab-case naming doesn't apply to it."
          ]
        },
        {
          _tag: "Text",
          text: "`reed dev` shows each governed file with the kind it got and the rules that apply to it, which is the quickest way to see why a file is judged the way it is."
        }
      ]
    },
    {
      heading: "Rules read the kind",
      blocks: [
        {
          _tag: "List",
          items: [
            "A rule with `appliesTo: [ViewFileKind]` runs only on files of those kinds.",
            "A rule with kinds and no lints describes those kinds. It applies to files of its kinds, so they show up under it in the explorer and the docs.",
            "A rule with lints and no `appliesTo` runs on every file in its scope. Its lints still get the file's kind, and decide for themselves."
          ]
        },
        {
          _tag: "Code",
          language: "ts",
          title: "a check lint that only fires in pure files",
          code: `check: ({ kind, report }) => {
  if (kind?.pure !== true) {
    return {}
  }
  return { Identifier: (node) => { … } }
}`
        }
      ]
    },
    {
      heading: "Adding a kind",
      blocks: [
        {
          _tag: "Text",
          text: "The docs app routes with `@effect/ui`, so its `+reed/weft-files/` rule adds a `*.route.ts` kind that exists only under `apps/docs/`: pure, with exports named `…Route`."
        },
        {
          _tag: "Code",
          language: "ts",
          title: "apps/docs/+reed/weft-files/route.rule-file-kind.ts",
          code: routeKindSource
        },
        {
          _tag: "List",
          items: [
            "Name the file after the suffix: `.route.ts` lives in `route.rule-file-kind.ts`, `.pure.map.ts` in `pure-map.rule-file-kind.ts`.",
            "Add it to a rule's `fileKinds`, and write the rule's description and examples: they're what people read about the kind.",
            "Put the rule in the `+reed/` of the folder the kind belongs to, so it doesn't leak into the rest of the repo."
          ]
        },
        {
          _tag: "Text",
          text: "Example layouts shows whole sets of folders and kinds: an effect-ui client, a server with services and repos, and a server with DDD layers."
        }
      ]
    }
  ]
}

const folders: Page = {
  id: "folders",
  area: "Guide",
  section: "Concepts",
  title: "+reed folders",
  lead: "Rules are found, never listed. A `+reed/` folder holds one flat folder per rule, and the rule governs the part of the repo the folder sits in.",
  intro: [],
  sections: [
    {
      heading: "One file per piece",
      blocks: [
        {
          _tag: "Code",
          language: "plain",
          title: "+reed/pure-files/",
          code: `pure-files.rule.ts             exports PureFilesRule
pure.rule-file-kind.ts         exports PureFileKind          (*.pure.ts)
pure-map.rule-file-kind.ts     exports PureMapFileKind       (*.pure.map.ts)
pure-predicate.rule-file-kind.ts
no-ambient.rule-lint.ts        exports NoAmbientLint         (id: no-ambient)
only-functions.rule-lint.ts
colocated-test.rule-lint.ts`
        },
        {
          _tag: "List",
          items: [
            "`<id>.rule.ts` exports exactly one `Rule.make(…)`, and its id is the folder's name.",
            "Each file kind is its own `<stem>.rule-file-kind.ts`: `.pure.map.ts` lives in `pure-map.rule-file-kind.ts`.",
            "Each lint is its own `<lint-id>.rule-lint.ts`, so another rule can reuse it with a plain import.",
            "A rule only uses kinds and lints declared in those files, and the folder holds nothing else."
          ]
        },
        {
          _tag: "Notice",
          text: "Breaking any of these is reported as `config/rule-files` by `reed check`, with the fix in the message."
        }
      ]
    },
    {
      heading: "Scope",
      blocks: [
        {
          _tag: "Code",
          language: "plain",
          code: `+reed/                          the whole repo
apps/docs/+reed/weft-files/     only apps/docs
apps/example-todo/+reed/        only the todo example`
        },
        {
          _tag: "List",
          items: [
            "A rule applies to every file under the folder that holds its `+reed/`.",
            "When a nested rule declares a kind a parent also declares, the nested one wins.",
            "A rule with lints checks every file in scope. A rule with only kinds applies to files of those kinds."
          ]
        }
      ]
    },
    {
      heading: "Adding rules",
      blocks: [
        {
          _tag: "Text",
          text: "`reed add` copies a rule's folder from the registry into your `+reed/`. From then on it's your code: change the description, add an example, tighten a lint."
        },
        {
          _tag: "Code",
          language: "shell",
          code: "pnpm reed add no-ternary pure-files\npnpm reed add weft-files --to apps/docs"
        }
      ]
    }
  ]
}

const engines: Page = {
  id: "engines",
  area: "Guide",
  section: "Concepts",
  title: "How a check runs",
  lead: "`reed check` finds every rule, works out which files each one governs, and runs each lint with the engine it was written for, all in one process.",
  intro: [
    {
      _tag: "Diagram",
      title: "From folders to findings",
      idle: "Nothing has run yet.",
      width: 100,
      height: 62,
      nodes: [
        { id: "config", label: "reed.config.ts", caption: "Roots and layout", x: 18, y: 8 },
        { id: "rules", label: "+reed/ folders", caption: "Found, not listed", x: 82, y: 8 },
        { id: "scope", label: "Scope", caption: "Files, kinds, rules", x: 50, y: 26 },
        { id: "builtin", label: "builtin", caption: "oxlint", x: 11, y: 46 },
        { id: "pattern", label: "pattern", caption: "ast-grep", x: 37, y: 46 },
        { id: "check", label: "check", caption: "oxc visitor", x: 63, y: 46 },
        { id: "tree", label: "tree", caption: "the file list", x: 89, y: 46 },
        { id: "findings", label: "Findings", caption: "rule/lint, file, line", x: 50, y: 60 }
      ],
      edges: [
        { from: "config", to: "scope", shape: "elbow" },
        { from: "rules", to: "scope", shape: "elbow" },
        { from: "scope", to: "builtin", shape: "elbow" },
        { from: "scope", to: "pattern", shape: "elbow" },
        { from: "scope", to: "check", shape: "elbow" },
        { from: "scope", to: "tree", shape: "elbow" },
        { from: "builtin", to: "findings", shape: "elbow" },
        { from: "pattern", to: "findings", shape: "elbow" },
        { from: "check", to: "findings", shape: "elbow" },
        { from: "tree", to: "findings", shape: "elbow" }
      ],
      steps: [
        {
          caption: "reed.config.ts says which roots to scan, and becomes the config rule.",
          nodes: ["config"],
          edges: []
        },
        {
          caption: "Every +reed/ folder is loaded, and its flat layout is checked as it loads.",
          nodes: ["rules"],
          edges: []
        },
        {
          caption: "Each file gets its kind and the rules in scope for it.",
          nodes: ["config", "rules", "scope"],
          edges: ["config->scope", "rules->scope"]
        },
        {
          caption:
            "Each lint runs on its engine: oxlint for builtins, ast-grep for patterns, an oxc AST walk for checks, and a plain function over the file list for trees.",
          nodes: ["scope", "builtin", "pattern", "check", "tree"],
          edges: ["scope->builtin", "scope->pattern", "scope->check", "scope->tree"]
        },
        {
          caption:
            "Every engine reports the same finding: rule, lint, file, line and a message that points back to the rule's file.",
          nodes: ["builtin", "pattern", "check", "tree", "findings"],
          edges: ["builtin->findings", "pattern->findings", "check->findings", "tree->findings"]
        }
      ]
    }
  ],
  sections: [
    {
      heading: "Engines",
      blocks: [
        {
          _tag: "Table",
          head: ["key", "runs on", "use it for"],
          rows: [
            ["`builtin`", "oxlint's own rules", "anything oxlint already checks: `curly`, `no-ternary`"],
            ["`pattern`", "ast-grep, in process", "syntax you can match with a pattern: comments, casts"],
            ["`check`", "an oxc-parser AST walk", "logic that needs the file's kind or its imports"],
            ["`tree`", "the list of governed files", "relations between files: colocated tests, layout"]
          ]
        },
        {
          _tag: "Files",
          files: [
            { name: "use-match.rule-lint.ts", code: useMatchLintSource, language: "ts" },
            { name: "any-comment.rule-lint.ts", code: anyCommentLintSource, language: "ts" },
            { name: "prefix.rule-lint.ts", code: prefixLintSource, language: "ts" },
            { name: "colocated-test.rule-lint.ts", code: colocatedTestLintSource, language: "ts" }
          ]
        }
      ]
    }
  ]
}

const tools: Page = {
  id: "tools",
  area: "Guide",
  section: "Tooling",
  title: "Hooks into your tools",
  lead: "reed doesn't replace your linter or test runner. It feeds them: one line each in the config files you already have.",
  intro: [],
  sections: [
    {
      heading: "oxlint",
      blocks: [
        {
          _tag: "Text",
          text: "`ReedOxlint.make` adds a JS plugin with every check lint, and turns on each builtin lint only for the files its rule governs. Your editor's oxlint extension shows rule findings as you type."
        },
        { _tag: "Code", language: "ts", title: "oxlint.config.ts", code: oxlintConfigSource }
      ]
    },
    {
      heading: "vitest",
      blocks: [
        {
          _tag: "Text",
          text: "`runRuleTests` makes one test per example: a good example must pass every lint, a bad one must be flagged by the lint it names. With `every-lint-flagged`, a lint without a bad example fails too."
        },
        { _tag: "Code", language: "ts", title: "packages/reed/test/rules.test.ts", code: ruleTestsSource }
      ]
    },
    {
      heading: "Vite",
      blocks: [
        {
          _tag: "Text",
          text: "`ReedVite.make` is a Vite plugin that serves the explorer: every rule, the files it governs, and what it finds, live as you edit. `reed dev` starts it on its own."
        },
        {
          _tag: "Code",
          language: "ts",
          code: `import * as ReedVite from "@kndwin/reed/ReedVite"

export default defineConfig({ plugins: [ReedVite.make({ root: "../..", base: "/__reed" })] })`
        }
      ]
    }
  ]
}

const getStarted: Page = {
  id: "get-started",
  area: "Guide",
  section: "Start",
  title: "Get started",
  lead: "Copy in a few rules, say what your workspace looks like, and point your linter and tests at them.",
  intro: [
    {
      _tag: "Notice",
      text: "reed isn't on npm yet. Everything here runs in this repo, where `pnpm reed` is the CLI."
    }
  ],
  sections: [
    {
      heading: "1. Add rules",
      blocks: [
        {
          _tag: "Text",
          text: "`reed add` with no names lists the registry. Name some, and their folders are copied into `+reed/`. They're your code from then on."
        },
        {
          _tag: "Code",
          language: "shell",
          code: "pnpm install\npnpm reed add\npnpm reed add no-ternary pure-files test-files"
        }
      ]
    },
    {
      heading: "2. Say what the workspace looks like",
      blocks: [
        {
          _tag: "Text",
          text: "`reed.config.ts` at the root names the packages and apps to check and how their `src/` is laid out. Every option has a default."
        },
        {
          _tag: "Code",
          language: "ts",
          title: "reed.config.ts",
          code: `import * as ReedConfig from "@kndwin/reed/ReedConfig"

export default ReedConfig.make({
  workspace: { roots: ["packages/*", "apps/*"] }
})`
        }
      ]
    },
    {
      heading: "3. Check",
      blocks: [
        {
          _tag: "Text",
          text: "`reed check` runs every rule over the workspace and exits 1 if anything is found. Each finding names the rule's file, so the fix is one click away."
        },
        { _tag: "Code", language: "shell", code: "pnpm reed check" }
      ]
    },
    {
      heading: "4. Hook in your tools",
      blocks: [
        {
          _tag: "Text",
          text: "One line in oxlint's config puts findings in your editor. One test file runs every rule's examples, so a rule that stops catching what it claims fails CI."
        },
        {
          _tag: "Code",
          language: "ts",
          code: `// oxlint.config.ts
export default defineConfig(await ReedOxlint.make(config, { plugins: ["typescript"] }))

// test/rules.test.ts
await ReedVitest.runRuleTests()`
        }
      ]
    }
  ]
}

const playground: Page = {
  id: "playground",
  area: "Guide",
  section: "Start",
  title: "The playground",
  lead: "`apps/example-todo` is a small app the rules run over, so you can watch them work on real code.",
  intro: [
    {
      _tag: "Table",
      head: ["part", "what it is"],
      rows: [
        ["`server-effect`", "an Effect `HttpApi` over an in-memory store, exporting the API contract"],
        [
          "`client-effect-ui`",
          "an `@effect/ui` component split into parts, calling the server through `HttpApiClient`"
        ],
        ["`apps/example-todo/+reed/`", "the rules only this app needs: `http-api-files` and `service-files`"]
      ]
    }
  ],
  sections: [
    {
      heading: "Run it",
      blocks: [
        {
          _tag: "Code",
          language: "shell",
          code: `pnpm todo:server     # http://localhost:3000
pnpm todo:client     # http://localhost:5173, proxies /api to the server
pnpm dev             # the explorer, http://localhost:5199`
        }
      ]
    },
    {
      heading: "Break it",
      blocks: [
        {
          _tag: "List",
          items: [
            "A ternary in `todo-list.view.ts`: `no-ternary/use-match`.",
            "A value import of the component in `todo-list.update.ts`: `component-parts/type-only-definition`.",
            "A file named `todoList.ts`: `config/naming`.",
            "`window` in a `*.pure.ts`: `pure-files/no-ambient`."
          ]
        },
        {
          _tag: "Text",
          text: "The explorer updates as you save, and shows which rule caught it and where that rule lives."
        }
      ]
    }
  ]
}

const writingRule: Page = {
  id: "writing-a-rule",
  area: "Guide",
  section: "Concepts",
  title: "Writing a rule",
  lead: "A rule is a folder of small files: the rule, one file per kind it declares, and one file per lint. Its examples are its tests.",
  intro: [],
  sections: [
    {
      heading: "A whole rule",
      blocks: [
        {
          _tag: "Text",
          text: "This is `no-ternary` from the registry, all of it. The rule imports its one lint from its own file, and its second example is the code that lint must flag."
        },
        {
          _tag: "Files",
          files: [
            { name: "no-ternary.rule.ts", code: noTernaryRuleSource, language: "ts" },
            { name: "use-match.rule-lint.ts", code: useMatchLintSource, language: "ts" }
          ]
        }
      ]
    },
    {
      heading: "Step by step",
      blocks: [
        {
          _tag: "List",
          items: [
            "Make `+reed/<id>/`. Put it next to the code it governs: the repo root, or inside one app.",
            "If the rule introduces a kind of file, write `<stem>.rule-file-kind.ts` with one `RuleFileKind.make`.",
            "Write each check as `<lint-id>.rule-lint.ts` with one `RuleLint.make`. Pick the engine by the key you pass.",
            "Write `<id>.rule.ts`: one `Rule.make` with a `RuleDescription`, the kinds and the lints.",
            "Give it a good example, and one bad example per lint, with `flags` naming that lint.",
            "Run `pnpm reed check` and `pnpm test`. The examples run as tests."
          ]
        }
      ]
    },
    {
      heading: "A rule with kinds",
      blocks: [
        {
          _tag: "Text",
          text: "`pure-files` declares three kinds and three lints. The `no-ambient` lint reads the file's kind from its context, so it only fires in files whose kind is pure."
        },
        {
          _tag: "Files",
          files: [
            { name: "pure-files.rule.ts", code: pureFilesRuleSource, language: "ts" },
            { name: "pure.rule-file-kind.ts", code: pureKindSource, language: "ts" },
            { name: "no-ambient.rule-lint.ts", code: noAmbientLintSource, language: "ts" }
          ]
        }
      ]
    }
  ]
}

const explorer: Page = {
  id: "explorer",
  area: "Guide",
  section: "Tooling",
  title: "The explorer",
  lead: "A page in your browser that shows every rule, the files it governs, and what it finds, live as you edit.",
  intro: [
    {
      _tag: "Code",
      language: "shell",
      code: `pnpm reed dev                # http://localhost:5199
pnpm reed dev --port 4000
pnpm reed state > state.json # the same data, as JSON`
    }
  ],
  sections: [
    {
      heading: "What it shows",
      blocks: [
        {
          _tag: "List",
          items: [
            "Every rule, grouped by the `+reed/` folder it lives in, with how many files it governs.",
            "Each rule's description, the kinds and lints it adds, and whether each example passes.",
            "Every governed file, with its kind, the rules that apply to it, and its findings.",
            "Counts of findings and failing examples in the header, so a glance says whether the repo is clean."
          ]
        }
      ]
    },
    {
      heading: "Inside your app's dev server",
      blocks: [
        {
          _tag: "Text",
          text: "`ReedVite.make` serves the same page from a Vite dev server you already run, at `/__reed/` by default."
        },
        {
          _tag: "Code",
          language: "ts",
          title: "vite.config.ts",
          code: `import * as ReedVite from "@kndwin/reed/ReedVite"

export default defineConfig({ plugins: [ReedVite.make({ root: "../.." })] })`
        }
      ]
    }
  ]
}

const ruleDocs: Page = {
  id: "rule-docs",
  area: "Guide",
  section: "Tooling",
  title: "Rule docs",
  lead: "Your rules as a handbook: one page per rule, with its description, its examples marked follows or flagged, and its lints.",
  intro: [
    {
      _tag: "Code",
      language: "shell",
      code: `pnpm reed docs                   # http://localhost:5200, reloads as you edit
pnpm reed docs --out site        # static HTML, ready for any host`
    }
  ],
  sections: [
    {
      heading: "Docs or explorer",
      blocks: [
        {
          _tag: "Text",
          text: "`reed docs` is for reading: what the conventions are and why, written for whoever joins the repo next. `reed dev` is for debugging: which files a rule governs, and what it finds in them."
        },
        {
          _tag: "Text",
          text: "Both read the same rule values, so the docs never drift from what `reed check` enforces."
        }
      ]
    }
  ]
}

export const guidePages: ReadonlyArray<Page> = [
  overview,
  getStarted,
  playground,
  fileKinds,
  layoutsPage,
  folders,
  engines,
  writingRule,
  tools,
  explorer,
  ruleDocs
]
