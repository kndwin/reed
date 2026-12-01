import type { RuleFileKindExportsSchema, RuleFileKindInputSchema, RuleFileKindSchema } from "./rule-file-kind.schema.ts"

export type RuleFileKindExports = typeof RuleFileKindExportsSchema.Type

export type RuleFileKind = typeof RuleFileKindSchema.Type

export type Input = typeof RuleFileKindInputSchema.Type

export const make = (input: Input): RuleFileKind => ({
  _tag: "RuleFileKind",
  suffix: input.suffix,
  name: input.name,
  pure: input.pure ?? false,
  test: input.test ?? false,
  tested: input.tested,
  exports: input.exports
})
