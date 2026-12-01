import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ConstantFileKind } from "./constant.rule-file-kind.ts"

export const ConstantFilesRule = Rule.make({
  id: "constant-files",
  description: RuleDescription.make({
    title: "Constant files",
    category: "File kinds",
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
