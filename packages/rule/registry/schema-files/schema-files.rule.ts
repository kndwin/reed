import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import { SchemaFileKind } from "./schema.rule-file-kind.ts"

export const SchemaFilesRule = Rule.make({
  id: "schema-files",
  description: RuleDescription.make({
    title: "Schema files",
    summary:
      "A `*.schema.ts` holds Effect Schemas, each named `…Schema`, and tagged errors named `…Error`. Data types come from them: `typeof XSchema.Type`.",
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/cart/cart.schema.ts",
        code: `import { Schema } from "effect"

export const CartSchema = Schema.Struct({ id: Schema.String, total: Schema.Number })`
      })
    ]
  }),
  fileKinds: [SchemaFileKind]
})
