import type { RuleInputSchema, RuleSchema } from "./rule.schema.ts"

export type Rule = typeof RuleSchema.Type

export type Input = typeof RuleInputSchema.Type

export const make = (input: Input): Rule => ({
  _tag: "Rule",
  id: input.id,
  description: input.description,
  fileKinds: input.fileKinds ?? [],
  appliesTo: input.appliesTo,
  linting: input.linting ?? []
})
