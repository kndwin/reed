import { Schema } from "effect"
import { RuleTextSchema } from "../../platform/rule/rule-description.schema.ts"

const NullableString = Schema.NullOr(Schema.String)

export const DocsKindSchema = Schema.Struct({
  label: Schema.String,
  pure: Schema.Boolean,
  test: Schema.Boolean,
  tested: NullableString,
  exports: NullableString
})

export const DocsLintSchema = Schema.Struct({
  id: Schema.String,
  engine: Schema.String,
  message: Schema.String,
  builtin: NullableString
})

export const DocsExampleSchema = Schema.Struct({
  title: NullableString,
  file: Schema.String,
  code: NullableString,
  files: Schema.NullOr(Schema.Array(Schema.String)),
  expected: NullableString
})

export const DocsRuleSchema = Schema.Struct({
  id: Schema.String,
  scope: Schema.String,
  file: Schema.String,
  description: RuleTextSchema,
  fileKinds: Schema.Array(Schema.UndefinedOr(DocsKindSchema)),
  appliesTo: Schema.NullOr(Schema.Array(Schema.UndefinedOr(DocsKindSchema))),
  lints: Schema.Array(DocsLintSchema),
  examples: Schema.Array(DocsExampleSchema),
  files: Schema.Array(Schema.String)
})

export const DocsInputSchema = Schema.Struct({
  name: Schema.String,
  rules: Schema.Array(DocsRuleSchema),
  live: Schema.Boolean
})

export const DocsPageSchema = Schema.Struct({ path: Schema.String, html: Schema.String })

export const SlugInputSchema = Schema.Struct({ rule: DocsRuleSchema, rules: Schema.Array(DocsRuleSchema) })
