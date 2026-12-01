import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"
import * as RuleLint from "@kndwin/rule/RuleLint"

export const MakeFileKind = RuleFileKind.make({
  suffix: ".make.ts",
  pure: true,
  exports: { functions: /^(make([A-Z]\w*)?|Service)$/, expected: "make, make… or Service" }
})

export const ExportsMakeLint = RuleLint.make({
  id: "exports-make",
  message: "A *.make.ts exports a `make`.",
  pattern: {
    kind: "program",
    not: {
      has: {
        kind: "export_statement",
        has: {
          kind: "lexical_declaration",
          has: { kind: "variable_declarator", has: { field: "name", regex: "^make$" } }
        }
      }
    }
  }
})

export const MakeFilesRule = Rule.make({
  id: "make-files",
  description: RuleDescription.make({
    title: "Make files",
    summary: "A `*.make.ts` constructs one thing: it exports `make`, and its types, so callers write `Thing.make(…)`.",
    points: [
      'Import it as a namespace: `import * as Thing from "./thing.make.ts"`.',
      "Helpers that build parts of it are named `make…`."
    ],
    examples: [
      RuleExample.make({
        code: `export interface Thing {
  readonly name: string
}

export const make = (name: string): Thing => ({ name })`
      }),
      RuleExample.make({
        title: "no make",
        code: `export const create = (name: string) => ({ name })`,
        flags: ExportsMakeLint
      })
    ]
  }),
  fileKinds: [MakeFileKind],
  appliesTo: [MakeFileKind],
  linting: [ExportsMakeLint]
})
