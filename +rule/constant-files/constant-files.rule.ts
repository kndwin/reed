import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import { ConstantFileKind } from "./constant.rule-file-kind.ts"

export const ConstantFilesRule = Rule.make({
  id: "constant-files",
  description: RuleDescription.make({
    title: "Constant files",
    summary: "A `*.constant.ts` holds values that never change: tables, defaults, copy. No functions with logic.",
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/cart/cart.constant.ts",
        code: `export const maxItems = 50`
      })
    ]
  }),
  fileKinds: [ConstantFileKind]
})
