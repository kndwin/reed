import type { LoadedRuleSchema, RuleSetSchema } from "./scope.schema.ts"

export type LoadedRule = typeof LoadedRuleSchema.Type

export type RuleSet = typeof RuleSetSchema.Type

export const make = (input: RuleSet): RuleSet => ({
  root: input.root,
  config: input.config,
  rules: input.rules.toSorted((a, b) => a.scope.length - b.scope.length || a.rule.id.localeCompare(b.rule.id))
})
