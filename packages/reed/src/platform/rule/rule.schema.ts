import { Schema } from "effect"
import { RuleDescriptionSchema } from "./rule-description.schema.ts"
import { RuleFileKindSchema } from "./rule-file-kind.schema.ts"
import { RuleLintSchema } from "./rule-lint.schema.ts"

export const RuleSchema = Schema.Struct({
  _tag: Schema.Literal("Rule"),
  id: Schema.String,
  description: RuleDescriptionSchema,
  fileKinds: Schema.Array(RuleFileKindSchema),
  appliesTo: Schema.UndefinedOr(Schema.Array(RuleFileKindSchema)),
  linting: Schema.Array(RuleLintSchema)
})

export const RuleInputSchema = Schema.Struct({
  id: Schema.String,
  description: RuleDescriptionSchema,
  fileKinds: Schema.optionalKey(Schema.Array(RuleFileKindSchema)),
  appliesTo: Schema.optionalKey(Schema.Array(RuleFileKindSchema)),
  linting: Schema.optionalKey(Schema.Array(RuleLintSchema))
})
