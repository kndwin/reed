import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { MakeFileKind } from "./make.rule-file-kind.ts"
import { ExportsMakeLint } from "./exports-make.rule-lint.ts"

export const MakeFilesRule = Rule.make({
  id: "make-files",
  description: RuleDescription.make({
    title: "Make files",
    category: "File kinds",
    summary: "A `*.make.ts` constructs one thing: it exports `make`, and its types, so callers write `Thing.make(…)`.",
    points: [
      'Import it as a namespace: `import * as Thing from "./thing.make.ts"`.',
      "Helpers that build parts of it are named `make…`."
    ],
    examples: [
      RuleExample.make({
        code: `
          export interface Thing {
            readonly name: string
          }

          export const make = (name: string): Thing => ({ name })
        `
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
