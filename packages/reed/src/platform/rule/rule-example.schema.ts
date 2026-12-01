import { Schema } from "effect"
import { RuleLintSchema } from "./rule-lint.schema.ts"

export const RuleExampleSchema = Schema.Struct({
  _tag: Schema.Literal("RuleExample"),
  title: Schema.UndefinedOr(Schema.String),
  file: Schema.UndefinedOr(Schema.String),
  code: Schema.UndefinedOr(Schema.String),
  files: Schema.UndefinedOr(Schema.Array(Schema.String)),
  flags: Schema.UndefinedOr(RuleLintSchema)
})
