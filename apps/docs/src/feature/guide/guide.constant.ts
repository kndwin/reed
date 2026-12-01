import type { Page } from "../../platform/content/content.schema.ts"

const root = "../../../../../"

const sources: Record<string, string> = import.meta.glob(
  [
    "../../../../../reed.config.ts",
    "../../../../../oxlint.config.ts",
    "../../../../../packages/reed/test/rules.test.ts",
    "../../../../../packages/reed/registry/*/*.ts"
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
const noAmbientLintSource = sources[`${root}packages/reed/registry/pure-files/no-ambient.rule-lint.ts`] ?? ""

const overview: Page = {
  id: "overview",
  area: "Guide",
  section: "Start",
  title: "Introduction",
  lead: "reed turns a codebase's conventions into code: `+reed/<id>/` folders whose rules lint and test themselves.",
  hero: {
    name: "reed",
    tagline: "Conventions as code.",
    pitch:
      "Write each convention once, as a rule next to the code it governs: what it says, which files it applies to, how it's checked, and the good and bad code that proves it. Your linter, your tests and these docs all read the same rule.",
    actions: [
      { label: "Get started", area: "Guide", id: "get-started", primary: true },
      { label: "Browse the rules", area: "Rules", id: "all", primary: false }
    ]
  },
  intro: [],
  sections: [
    {
      heading: "Three things you write",
      blocks: [
        {
          _tag: "Cards",
          cards: [
            {
              label: "RuleFileKind.make",
              title: "A file kind",
              text: "A kind of file, by suffix: whether it's pure, whether it needs a test beside it, and how its exports are named."
            },
            {
              label: "RuleLint.make",
              title: "A lint",
              text: "One check with a message. It runs on oxlint, ast-grep, an AST visitor or the file tree, depending on the key you pass."
            },
            {
              label: "Rule.make",
              title: "A rule",
              text: "The convention itself: a description written as data, its kinds and lints, and examples that run as tests."
            }
          ]
        },
        {
          _tag: "Files",
          files: [
            { name: "pure.rule-file-kind.ts", code: pureKindSource, language: "ts" },
            { name: "no-ambient.rule-lint.ts", code: noAmbientLintSource, language: "ts" },
            { name: "pure-files.rule.ts", code: pureFilesRuleSource, language: "ts" }
          ]
        }
      ]
    },
    {
      heading: "Where a rule goes",
      blocks: [
        {
          _tag: "Text",
          text: "One rule feeds every tool that cares about it. Nothing is written twice, so the explanation and the check can't drift apart."
        },
        {
          _tag: "Diagram",
          title: "Where a rule goes",
          idle: "A rule is a folder of plain values.",
          width: 100,
          height: 62,
          nodes: [
            { id: "folder", label: "+reed/<id>/", caption: "One folder per convention", x: 50, y: 8 },
            { id: "description", label: "RuleDescription", caption: "What and why", x: 14, y: 28 },
            { id: "kinds", label: "RuleFileKind", caption: "Which files", x: 38, y: 28 },
            { id: "lints", label: "RuleLint", caption: "How it's checked", x: 62, y: 28 },
            { id: "examples", label: "RuleExample", caption: "Good and bad code", x: 86, y: 28 },
            { id: "check", label: "reed check", caption: "CI", x: 14, y: 54 },
            { id: "oxlint", label: "oxlint", caption: "Your editor", x: 38, y: 54 },
            { id: "vitest", label: "vitest", caption: "Examples as tests", x: 62, y: 54 },
            { id: "docs", label: "reed dev, docs", caption: "Pages like this one", x: 86, y: 54 }
          ],
          edges: [
            { from: "folder", to: "description", shape: "elbow" },
            { from: "folder", to: "kinds", shape: "elbow" },
            { from: "folder", to: "lints", shape: "elbow" },
            { from: "folder", to: "examples", shape: "elbow" },
            { from: "lints", to: "check", shape: "elbow" },
            { from: "lints", to: "oxlint", shape: "elbow" },
            { from: "examples", to: "vitest", shape: "elbow" },
            { from: "description", to: "docs", shape: "elbow", dashed: true }
          ],
          steps: [
            {
              caption: "A convention is a folder under +reed/. It applies to the part of the repo it sits in.",
              nodes: ["folder"],
              edges: []
            },
            {
              caption: "The rule describes itself as data: a title, a summary, points and a table.",
              nodes: ["folder", "description"],
              edges: ["folder->description"]
            },
            {
              caption: "It can declare file kinds, like *.pure.ts, that say what a file may hold.",
              nodes: ["folder", "kinds"],
              edges: ["folder->kinds"]
            },
            {
              caption:
                "Its lints check the code: an oxlint builtin, an ast-grep pattern, an AST visitor or a check over the file tree.",
              nodes: ["folder", "lints"],
              edges: ["folder->lints"]
            },
            {
              caption: "Its examples show good and bad code. A bad example names the lint that must flag it.",
              nodes: ["folder", "examples"],
              edges: ["folder->examples"]
            },
            {
              caption: "reed check runs every lint over the workspace, and oxlint runs the same lints in your editor.",
              nodes: ["lints", "check", "oxlint"],
              edges: ["lints->check", "lints->oxlint"]
            },
            {
              caption: "vitest runs every example, so a rule that stops catching what it claims to fails its own test.",
              nodes: ["examples", "vitest"],
              edges: ["examples->vitest"]
            },
            {
              caption:
                "And because the description is data, the explorer and these docs render it straight from the rule.",
              nodes: ["description", "docs"],
              edges: ["description->docs"]
            }
          ]
        }
      ]
    },
    {
      heading: "Why it's built this way",
      blocks: [
        {
          _tag: "Table",
          head: ["choice", "what you get"],
          rows: [
            [
              "Rules are code, not config",
              "Types, imports and reuse. A lint lives in its own file, so another rule can share it with a plain import."
            ],
            [
              "Examples are tests",
              "A bad example names the lint that must flag it. A rule that stops catching what it claims fails CI."
            ],
            [
              "Found, not listed",
              "Drop a folder in `+reed/` and it applies to everything under that folder. `reed.config.ts` never lists rules."
            ],
            [
              "Copied, not installed",
              "`reed add` copies a rule's source into your repo, like shadcn. Change the wording, tighten a lint, it's yours."
            ],
            [
              "Your tools, not new ones",
              "Findings show up in oxlint and vitest through one line in each config. `reed check` is the same run, for CI."
            ]
          ]
        }
      ]
    },
    {
      heading: "Where findings show up",
      blocks: [
        {
          _tag: "Table",
          head: ["where", "how", "when"],
          rows: [
            ["your editor", "`ReedOxlint.make` in `oxlint.config.ts`", "as you type"],
            ["your tests", "`ReedVitest.runRuleTests()`", "every test run"],
            ["CI", "`reed check`", "every push, exits 1 on findings"],
            ["the explorer", "`reed dev`, or `ReedVite` in your dev server", "live, as files change"],
            ["these docs", "a page built from each `Rule` value", "every deploy"]
          ]
        }
      ]
    },
    {
      heading: "What's in this repo",
      blocks: [
        {
          _tag: "Table",
          head: ["path", "what it is"],
          rows: [
            ["`packages/reed`", "the primitives, the engine, the CLI and the oxlint, vitest and Vite hooks"],
            ["`packages/reed/registry`", "rules you can copy in with `reed add`"],
            ["`+reed/`", "the rules this repo follows: the registry's, plus its own"],
            ["`apps/example-todo`", "an Effect server and an effect-ui client: the playground the rules run on"],
            ["`apps/docs`", "this site, built with Weft, and checked by the same rules"]
          ]
        }
      ]
    },
    {
      heading: "The name",
      blocks: [
        {
          _tag: "Text",
          text: "A reed is the comb on a loom that keeps the warp threads evenly spaced and presses every pass of the weft into place. It sits beside Weft and Warp, and does that job for a codebase."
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

export const guidePages: ReadonlyArray<Page> = [
  overview,
  getStarted,
  playground,
  folders,
  engines,
  writingRule,
  tools,
  explorer
]
