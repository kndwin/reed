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

const ruleConfigSource = sources[`${root}reed.config.ts`] ?? ""
const oxlintConfigSource = sources[`${root}oxlint.config.ts`] ?? ""
const ruleTestsSource = sources[`${root}packages/reed/test/rules.test.ts`] ?? ""
const noTernaryRuleSource = sources[`${root}packages/reed/registry/no-ternary/no-ternary.rule.ts`] ?? ""
const useMatchLintSource = sources[`${root}packages/reed/registry/no-ternary/use-match.rule-lint.ts`] ?? ""
const anyCommentLintSource = sources[`${root}packages/reed/registry/no-comments/any-comment.rule-lint.ts`] ?? ""
const prefixLintSource = sources[`${root}packages/reed/registry/function-names/prefix.rule-lint.ts`] ?? ""
const colocatedTestLintSource = sources[`${root}packages/reed/registry/pure-files/colocated-test.rule-lint.ts`] ?? ""
const pureKindSource = sources[`${root}packages/reed/registry/pure-files/pure.rule-file-kind.ts`] ?? ""

const overview: Page = {
  id: "overview",
  group: "Guide",
  title: "Conventions as code",
  lead: "reed turns a codebase's conventions into code. Each convention is a `+reed/<id>/` folder that says what it is, which files it governs and how it's checked, with good and bad examples that run as tests.",
  intro: [
    {
      _tag: "Notice",
      text: "A reed is the comb on a loom that keeps the warp threads evenly spaced and presses every pass of the weft into place. It sits beside Weft and Warp, and does that job for a codebase."
    },
    {
      _tag: "Text",
      text: "Conventions usually live in a README nobody reads, or in lint config nobody can explain. reed keeps the explanation, the check and the proof in one place, next to the code they govern, and the same values feed the CLI, your editor, your tests and these docs."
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
          caption: "And because the description is data, the explorer and these docs render it straight from the rule.",
          nodes: ["description", "docs"],
          edges: ["description->docs"]
        }
      ]
    }
  ],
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
    }
  ]
}

const primitives: Page = {
  id: "primitives",
  group: "Guide",
  title: "The pieces",
  lead: "Five constructors make a rule, and a sixth makes the workspace config. Every one returns a plain, tagged value, so the CLI, the hooks and these docs can all read them.",
  intro: [],
  sections: [
    {
      heading: "Constructors",
      blocks: [
        {
          _tag: "Entries",
          entries: [
            {
              title: "Rule.make",
              text: "A convention: its id, description, the file kinds it declares, the kinds it applies to, and its lints. A rule with no lints only declares kinds.",
              code: `Rule.make({
  id: "pure-files",
  description: RuleDescription.make({ … }),
  fileKinds: [PureFileKind, PureMapFileKind],
  linting: [NoAmbientLint, OnlyFunctionsLint, ColocatedTestLint]
})`
            },
            {
              title: "RuleDescription.make",
              text: "What the rule says, as data: a title, a summary, points, an optional table and sections. It's validated with Effect Schema when the rule loads.",
              code: `RuleDescription.make({
  title: "No ternaries",
  summary: "Every branch that produces a value goes through \`Match\`.",
  points: ["Type-level conditionals are allowed."],
  examples: [RuleExample.make({ code: "…" })]
})`
            },
            {
              title: "RuleExample.make",
              text: "A snippet, or a file tree for tree lints. With `flags`, it's bad code, and the named lint must flag it. Without, it must pass every lint.",
              code: `RuleExample.make({
  title: "a ternary",
  code: \`export const label = (done: boolean) => (done ? "Done" : "Todo")\`,
  flags: NoTernaryLint
})`
            },
            {
              title: "RuleFileKind.make",
              text: "A kind of file, by suffix or exact name: whether it's pure, whether it needs a colocated test, and how its exports are named.",
              code: pureKindSource
            },
            {
              title: "RuleLint.make",
              text: "One check, with an id and a message. Which key you pass picks the engine: builtin, pattern, check or tree.",
              code: anyCommentLintSource
            },
            {
              title: "ReedConfig.make",
              text: "The workspace's high-level assumptions, in reed.config.ts. It never lists rules: those are found in +reed/ folders.",
              code: `ReedConfig.make({
  workspace: { roots: ["packages/*", "apps/*"] },
  layout: { features: { isolated: true } }
})`
            }
          ]
        }
      ]
    }
  ]
}

const folders: Page = {
  id: "folders",
  group: "Guide",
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

const config: Page = {
  id: "config",
  group: "Guide",
  title: "reed.config.ts",
  lead: "The workspace's assumptions, made with `ReedConfig.make`: where source lives, how `src/` is laid out, and how strict file kinds are.",
  intro: [{ _tag: "Code", language: "ts", title: "reed.config.ts", code: ruleConfigSource }],
  sections: [
    {
      heading: "Options",
      blocks: [
        {
          _tag: "Table",
          head: ["option", "means"],
          rows: [
            ["`workspace.roots`", "globs for the packages and apps to check"],
            ["`workspace.sourceDirs`", "the folders inside each root that hold source"],
            ["`workspace.ignore`", "files no rule looks at, like components `weft add` copied in"],
            ["`layout.src`", "what `src/` may hold, e.g. `feature/<name>/**`"],
            ["`layout.features.isolated`", "a feature never imports another feature"],
            ["`layout.naming`", "kebab-case file and folder names"],
            ["`fileKinds.strict`", "every source file must be a declared kind"],
            ["`fileKinds.conflicts`", "`nested-wins` lets a nested rule redefine a kind"],
            ["`rules.examples`", "`every-lint-flagged` makes every lint prove itself with a bad example"]
          ]
        }
      ]
    },
    {
      heading: "It's a rule too",
      blocks: [
        {
          _tag: "Text",
          text: "The config compiles into a rule named `config`, with the lints `layout`, `naming`, `file-kind` and `feature-isolation`. Its findings look and travel exactly like any other rule's."
        }
      ]
    }
  ]
}

const engines: Page = {
  id: "engines",
  group: "Guide",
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
  group: "Guide",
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

export default defineConfig({ plugins: [ReedVite.make({ root: "../..", base: "/__rule" })] })`
        }
      ]
    }
  ]
}

const cli: Page = {
  id: "cli",
  group: "Guide",
  title: "The CLI",
  lead: "`reed` is an Effect CLI with four commands. `reed --help` lists them, and each takes `--help` too.",
  intro: [
    {
      _tag: "Table",
      head: ["command", "does"],
      rows: [
        [
          "`reed add [rules…] [--to dir] [--force]`",
          "copies rules from the registry, or lists them when you name none"
        ],
        ["`reed check`", "runs every rule over the workspace, and exits 1 on findings"],
        ["`reed dev [--port 5199]`", "serves the explorer"],
        ["`reed state`", "prints the explorer's state as JSON"]
      ]
    }
  ],
  sections: [
    {
      heading: "In this repo",
      blocks: [
        {
          _tag: "Code",
          language: "shell",
          code: `pnpm reed add
pnpm lint
pnpm dev
pnpm run ci`
        },
        {
          _tag: "Text",
          text: "`pnpm lint` is `reed check`, and `pnpm run ci` runs format, types, `reed check` and every test, the rule examples included."
        }
      ]
    }
  ]
}

export const guidePages: ReadonlyArray<Page> = [overview, primitives, folders, config, engines, tools, cli]
