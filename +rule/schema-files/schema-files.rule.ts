import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const SchemaFileKind = RuleFileKind.make({
  suffix: ".schema.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*(Schema|Error)$/, expected: "…Schema, or …Error for a tagged error" }
})

export const SchemaFilesRule = Rule.make({
  id: "schema-files",
  description: RuleDescription.make({
    title: "Schema files",
    summary:
      "A `*.schema.ts` holds Effect Schemas, each named `…Schema`. Data types come from them: `typeof XSchema.Type`.",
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
