import type { Page } from "../../platform/content/content.schema.ts"

const root = "../../../../../"

const sources: Record<string, string> = import.meta.glob(
  [
    "../../../../../reed.config.ts",
    "../../../../../packages/reed/src/platform/rule/*.ts",
    "../../../../../packages/reed/src/platform/config/*.make.ts",
    "../../../../../packages/reed/src/platform/cli/cli.build.ts",
    "../../../../../packages/reed/src/feature/*/reed-*.build.ts",
    "../../../../../packages/reed/registry/*/*.ts"
  ],
  { eager: true, query: "?raw", import: "default" }
)

const source = (path: string): string => sources[`${root}${path}`] ?? ""

const rulePath = "packages/reed/src/platform/rule"

const rule: Page = {
  id: "rule",
  area: "Reference",
  section: "Primitives",
  title: "Rule",
  lead: "`Rule.make` makes one convention: its id, its description, the file kinds it declares, and the lints that check it.",
  intro: [
    {
      _tag: "Code",
      language: "ts",
      code: `import * as Rule from "@kndwin/reed/Rule"

export const PureFilesRule = Rule.make({
  id: "pure-files",
  description: RuleDescription.make({ … }),
  fileKinds: [PureFileKind, PureMapFileKind, PurePredicateFileKind],
  linting: [NoAmbientLint, OnlyFunctionsLint, ColocatedTestLint]
})`
    }
  ],
  sections: [
    {
      heading: "Fields",
      blocks: [
        {
          _tag: "Table",
          head: ["field", "means"],
          rows: [
            ["`id`", "the rule's name, and the name of its `+reed/<id>/` folder"],
            ["`description`", "a `RuleDescription`: what it says, with examples"],
            ["`fileKinds`", "the kinds of file it introduces, each from a `*.rule-file-kind.ts`"],
            ["`appliesTo`", "limits the lints to files of these kinds"],
            ["`linting`", "its lints, each from a `*.rule-lint.ts`"]
          ]
        },
        {
          _tag: "Text",
          text: "A rule with lints checks every file in its scope. A rule with no lints only declares kinds, and applies to files of those kinds."
        }
      ]
    },
    {
      heading: "Source",
      blocks: [{ _tag: "Code", language: "ts", title: "rule.make.ts", code: source(`${rulePath}/rule.make.ts`) }]
    }
  ]
}

const ruleDescription: Page = {
  id: "rule-description",
  area: "Reference",
  section: "Primitives",
  title: "RuleDescription",
  lead: "`RuleDescription.make` is what a rule says, as data. It's validated with Effect Schema when the rule loads, and these docs render it as the rule's page.",
  intro: [
    {
      _tag: "Code",
      language: "ts",
      code: `RuleDescription.make({
  title: "No ternaries",
  summary: "Every branch that produces a value goes through \`Match\`.",
  points: ["Type-level conditionals are allowed."],
  table: { head: ["instead of", "write"], rows: [["\`a ? b : c\`", "\`Match.value(a).pipe(…)\`"]] },
  sections: [{ heading: "Why", paragraphs: ["…"] }],
  examples: [RuleExample.make({ code: "…" })]
})`
    }
  ],
  sections: [
    {
      heading: "Fields",
      blocks: [
        {
          _tag: "Table",
          head: ["field", "means"],
          rows: [
            ["`title`", "the rule's name for people"],
            ["`summary`", "one or two sentences: the convention itself"],
            [
              "`category`",
              "optional: the group the rule is listed under, such as `Code style` or `Client · effect-ui`"
            ],
            ["`points`", "the details, one per line"],
            ["`table`", "an optional `head` and `rows`, for kinds or before-and-after"],
            ["`sections`", "longer prose, as a `heading` and `paragraphs`"],
            ["`examples`", "`RuleExample`s, which run as tests"]
          ]
        },
        { _tag: "Text", text: "Text can use backticks for inline code: the explorer and these docs render it." }
      ]
    },
    {
      heading: "Source",
      blocks: [
        {
          _tag: "Files",
          files: [
            { name: "rule-description.make.ts", code: source(`${rulePath}/rule-description.make.ts`), language: "ts" },
            {
              name: "rule-description.schema.ts",
              code: source(`${rulePath}/rule-description.schema.ts`),
              language: "ts"
            }
          ]
        }
      ]
    }
  ]
}

const ruleExample: Page = {
  id: "rule-example",
  area: "Reference",
  section: "Primitives",
  title: "RuleExample",
  lead: "`RuleExample.make` is code a rule shows. Without `flags` it must pass every lint; with `flags` it's bad code, and that lint must flag it.",
  intro: [
    {
      _tag: "Code",
      language: "ts",
      code: `RuleExample.make({
  title: "a ternary",
  file: "packages/x/src/feature/todo/todo.pure.ts",
  code: \`export const label = (done: boolean) => (done ? "Done" : "Todo")\`,
  flags: NoTernaryLint
})

RuleExample.make({
  title: "a pure file without its test",
  files: ["packages/x/src/feature/todo/todo.pure.ts"],
  flags: ColocatedTestLint
})`
    }
  ],
  sections: [
    {
      heading: "Fields",
      blocks: [
        {
          _tag: "Table",
          head: ["field", "means"],
          rows: [
            ["`title`", "what the example shows"],
            [
              "`code`",
              "a snippet, checked as one file. Start it with a newline and indent it with the code around it: the common indent is removed"
            ],
            ["`file`", "the path the snippet pretends to have, so kinds and scope apply"],
            ["`files`", "instead of `code`: a list of paths, for tree lints"],
            ["`flags`", "the lint that must report this example"]
          ]
        },
        {
          _tag: "Text",
          text: '`ReedVitest` runs each example as a test. With `rules.examples: "every-lint-flagged"` in `reed.config.ts`, every lint also needs a bad example that it flags.'
        }
      ]
    },
    {
      heading: "Source",
      blocks: [
        {
          _tag: "Code",
          language: "ts",
          title: "rule-example.make.ts",
          code: source(`${rulePath}/rule-example.make.ts`)
        }
      ]
    }
  ]
}

const ruleFileKind: Page = {
  id: "rule-file-kind",
  area: "Reference",
  section: "Primitives",
  title: "RuleFileKind",
  lead: "`RuleFileKind.make` is a kind of file, matched by suffix or by exact name. It says whether the file is pure, whether it needs a colocated test, and how its exports are named.",
  intro: [
    {
      _tag: "Code",
      language: "ts",
      title: "pure.rule-file-kind.ts",
      code: source("packages/reed/registry/pure-files/pure.rule-file-kind.ts")
    }
  ],
  sections: [
    {
      heading: "Fields",
      blocks: [
        {
          _tag: "Table",
          head: ["field", "means"],
          rows: [
            ["`suffix`", "matches files ending in it, like `.pure.ts`"],
            ["`name`", "instead of `suffix`: matches one file name, like `main.ts`"],
            ["`pure`", "the file may not touch globals"],
            ["`test`", "the file is a test"],
            ["`tested`", '`"colocated"`: the file needs an `x.test.ts` beside it'],
            ["`exports`", "`functions` and `all` patterns for export names, and `expected` to say them in a message"]
          ]
        },
        {
          _tag: "Text",
          text: "With `fileKinds.strict`, every source file must be some declared kind. The kind file's name follows the suffix: `.pure.map.ts` lives in `pure-map.rule-file-kind.ts`. Guide → File kinds explains why the set is closed and how a file gets its kind."
        }
      ]
    },
    {
      heading: "Source",
      blocks: [
        {
          _tag: "Code",
          language: "ts",
          title: "rule-file-kind.make.ts",
          code: source(`${rulePath}/rule-file-kind.make.ts`)
        }
      ]
    }
  ]
}

const ruleLint: Page = {
  id: "rule-lint",
  area: "Reference",
  section: "Primitives",
  title: "RuleLint",
  lead: "`RuleLint.make` is one check, with an id and a message. Which key you pass picks the engine it runs on.",
  intro: [
    {
      _tag: "Table",
      head: ["key", "runs on", "gets", "use it for"],
      rows: [
        ["`builtin`", "oxlint's own rules", "an oxlint rule name and options", "anything oxlint already checks"],
        ["`pattern`", "ast-grep, in process", "an ast-grep rule", "syntax a pattern can match: comments, casts"],
        [
          "`check`",
          "an oxc-parser AST walk",
          "`{ filename, kind, comments, report }`, returns visitors",
          "logic that needs the file's kind or imports"
        ],
        ["`tree`", "the governed file list", "`{ files, kindOf }`, returns files to report", "relations between files"]
      ]
    }
  ],
  sections: [
    {
      heading: "One of each",
      blocks: [
        {
          _tag: "Files",
          files: [
            {
              name: "use-match.rule-lint.ts",
              code: source("packages/reed/registry/no-ternary/use-match.rule-lint.ts"),
              language: "ts"
            },
            {
              name: "any-comment.rule-lint.ts",
              code: source("packages/reed/registry/no-comments/any-comment.rule-lint.ts"),
              language: "ts"
            },
            {
              name: "prefix.rule-lint.ts",
              code: source("packages/reed/registry/function-names/prefix.rule-lint.ts"),
              language: "ts"
            },
            {
              name: "colocated-test.rule-lint.ts",
              code: source("packages/reed/registry/pure-files/colocated-test.rule-lint.ts"),
              language: "ts"
            }
          ]
        },
        {
          _tag: "Text",
          text: "A lint's full id is `<rule>/<lint>`, like `no-ternary/use-match`. That's what findings, test names and oxlint show."
        }
      ]
    },
    {
      heading: "Source",
      blocks: [
        { _tag: "Code", language: "ts", title: "rule-lint.make.ts", code: source(`${rulePath}/rule-lint.make.ts`) }
      ]
    }
  ]
}

const config: Page = {
  id: "reed-config",
  area: "Reference",
  section: "Primitives",
  title: "ReedConfig",
  lead: "The workspace's assumptions, made with `ReedConfig.make`: where source lives, how `src/` is laid out, and how strict file kinds are.",
  intro: [
    { _tag: "Code", language: "ts", title: "reed.config.ts", code: source("reed.config.ts") },
    {
      _tag: "Text",
      text: "Every option has a default, so `ReedConfig.make()` with nothing is a valid config. It never lists rules: those are found in `+reed/` folders."
    }
  ],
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
            [
              "`workspace.include`",
              "globs for other files the rules check too, like `**/*.config.ts`; they need a declared kind, but layout and naming checks skip them"
            ],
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
    },
    {
      heading: "Source",
      blocks: [
        {
          _tag: "Files",
          files: [
            {
              name: "reed-config.make.ts",
              code: source("packages/reed/src/platform/config/reed-config.make.ts"),
              language: "ts"
            },
            {
              name: "config-rule.make.ts",
              code: source("packages/reed/src/platform/config/config-rule.make.ts"),
              language: "ts"
            }
          ]
        }
      ]
    }
  ]
}

const cli: Page = {
  id: "cli",
  area: "Reference",
  section: "Tooling",
  title: "CLI",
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
        [
          "`reed test`",
          "runs every rule's examples, checks each lint has a bad example it flags, and exits 1 on failures"
        ],
        ["`reed dev [--port 5199]`", "serves the explorer"],
        ["`reed docs [--port 5200] [--out dir]`", "serves the rules as a handbook, or writes it out as static HTML"],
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
    },
    {
      heading: "Source",
      blocks: [
        {
          _tag: "Code",
          language: "ts",
          title: "packages/reed/src/platform/cli/cli.build.ts",
          code: source("packages/reed/src/platform/cli/cli.build.ts")
        }
      ]
    }
  ]
}

const hooks: Page = {
  id: "hooks",
  area: "Reference",
  section: "Tooling",
  title: "Tool hooks",
  lead: "The three hooks, one per tool. Each is a single call in the config file the tool already reads.",
  intro: [
    {
      _tag: "Table",
      head: ["export", "signature", "does"],
      rows: [
        [
          "`ReedOxlint.make`",
          "`(config, base?) => Promise<OxlintConfig>`",
          "adds the `reed` JS plugin with every check lint, and each builtin lint as an override scoped to its rule's files"
        ],
        [
          "`ReedVitest.runRuleTests`",
          "`({ cwd? }) => Promise<void>`",
          "one test per example, plus one per lint that needs a bad example"
        ],
        [
          "`ReedVite.make`",
          "`({ root?, base? }) => Plugin`",
          "serves the explorer at `base`, `/__reed/` by default, and reloads it as files change"
        ]
      ]
    }
  ],
  sections: [
    {
      heading: "Source",
      blocks: [
        {
          _tag: "Files",
          files: [
            {
              name: "reed-oxlint.build.ts",
              code: source("packages/reed/src/feature/oxlint/reed-oxlint.build.ts"),
              language: "ts"
            },
            {
              name: "reed-vitest.build.ts",
              code: source("packages/reed/src/feature/vitest/reed-vitest.build.ts"),
              language: "ts"
            },
            {
              name: "reed-vite.build.ts",
              code: source("packages/reed/src/feature/dev/reed-vite.build.ts"),
              language: "ts"
            }
          ]
        }
      ]
    }
  ]
}

export const referencePages: ReadonlyArray<Page> = [
  rule,
  ruleDescription,
  ruleExample,
  ruleFileKind,
  ruleLint,
  config,
  cli,
  hooks
]
