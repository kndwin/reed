import { Schema } from "effect"
import { RuleExampleSchema } from "../rule/rule-example.schema.ts"
import { FindingSchema } from "../scope/scope.schema.ts"

export const ExampleResultSchema = Schema.Struct({
  rule: Schema.String,
  index: Schema.Number,
  example: RuleExampleSchema,
  file: Schema.String,
  expected: Schema.UndefinedOr(Schema.String),
  findings: Schema.Array(FindingSchema),
  ok: Schema.Boolean
})

export const CoverageResultSchema = Schema.Struct({ rule: Schema.String, lint: Schema.String, ok: Schema.Boolean })
