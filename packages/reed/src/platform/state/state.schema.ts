import { Schema } from "effect"
import { RuleTextSchema } from "../rule/rule-description.schema.ts"
import { FindingSchema } from "../scope/scope.schema.ts"

const NullableString = Schema.NullOr(Schema.String)

export const StateKindSchema = Schema.Struct({
  label: Schema.String,
  pure: Schema.Boolean,
  test: Schema.Boolean,
  tested: NullableString,
  exports: NullableString
})

export const StateLintSchema = Schema.Struct({
  id: Schema.String,
  engine: Schema.String,
  message: Schema.String,
  builtin: NullableString,
  pattern: Schema.Unknown
})

export const StateExampleSchema = Schema.Struct({
  title: NullableString,
  file: Schema.String,
  code: NullableString,
  files: Schema.NullOr(Schema.Array(Schema.String)),
  expected: NullableString,
  ok: Schema.Boolean,
  findings: Schema.Array(FindingSchema)
})

export const StateRuleSchema = Schema.Struct({
  id: Schema.String,
  scope: Schema.String,
  file: Schema.String,
  description: RuleTextSchema,
  fileKinds: Schema.Array(StateKindSchema),
  appliesTo: Schema.NullOr(Schema.Array(StateKindSchema)),
  lints: Schema.Array(StateLintSchema),
  examples: Schema.Array(StateExampleSchema),
  coverage: Schema.Array(Schema.Struct({ lint: Schema.String, ok: Schema.Boolean })),
  files: Schema.Array(Schema.String),
  findings: Schema.Array(FindingSchema)
})

export const StateFileSchema = Schema.Struct({
  file: Schema.String,
  kind: Schema.NullOr(StateKindSchema),
  rules: Schema.Array(Schema.String),
  findings: Schema.Array(FindingSchema)
})

export const StateSchema = Schema.Struct({
  root: Schema.String,
  config: Schema.Unknown,
  rules: Schema.Array(StateRuleSchema),
  files: Schema.Array(StateFileSchema),
  findings: Schema.Array(FindingSchema)
})
