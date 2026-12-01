import { Schema } from "effect"

export const RuleFileKindExportsSchema = Schema.Struct({
  functions: Schema.optional(Schema.RegExp),
  all: Schema.optional(Schema.RegExp),
  expected: Schema.String
})

export const RuleFileKindTestedSchema = Schema.Literal("colocated")

export const RuleFileKindSchema = Schema.Struct({
  _tag: Schema.Literal("RuleFileKind"),
  suffix: Schema.optional(Schema.String),
  name: Schema.optional(Schema.String),
  pure: Schema.Boolean,
  test: Schema.Boolean,
  tested: Schema.optional(RuleFileKindTestedSchema),
  exports: Schema.optional(RuleFileKindExportsSchema)
})

export const RuleFileKindInputSchema = Schema.Struct({
  suffix: Schema.optionalKey(Schema.String),
  name: Schema.optionalKey(Schema.String),
  pure: Schema.optionalKey(Schema.Boolean),
  test: Schema.optionalKey(Schema.Boolean),
  tested: Schema.optionalKey(RuleFileKindTestedSchema),
  exports: Schema.optionalKey(RuleFileKindExportsSchema)
})
