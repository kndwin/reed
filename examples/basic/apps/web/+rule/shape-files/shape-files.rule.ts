import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const ShapeFileKind = RuleFileKind.make({
  suffix: ".shape.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Shape$/, expected: "…Shape" }
})

export const ShapeFilesRule = Rule.make({
  id: "shape-files",
  description: RuleDescription.make({
    title: "Shape files",
    summary:
      "A `*.shape.ts` declares a shape contract shared by client and server: a name, its params, its row and a key.",
    points: [
      "This rule lives in `apps/web/+rule/`, so `.shape.ts` is only a known file kind inside `apps/web/`.",
      "It declares naming through its file kind; the shared `function-names` rule does the checking."
    ],
    examples: [
      RuleExample.make({
        file: "apps/web/src/feature/issue/issue.shape.ts",
        code: `export const IssueShape = { name: "issues", key: "id" }`
      })
    ]
  }),
  fileKinds: [ShapeFileKind]
})
