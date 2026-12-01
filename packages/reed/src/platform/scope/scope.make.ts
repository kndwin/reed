import type { ReedConfig } from "../config/reed-config.make.ts"
import type { Rule } from "../rule/rule.make.ts"

export interface LoadedRule {
  readonly rule: Rule
  readonly file: string
  readonly scope: string
}

export interface RuleSet {
  readonly root: string
  readonly config: ReedConfig
  readonly rules: ReadonlyArray<LoadedRule>
}

export const make = (input: RuleSet): RuleSet => ({
  root: input.root,
  config: input.config,
  rules: input.rules.toSorted((a, b) => a.scope.length - b.scope.length || a.rule.id.localeCompare(b.rule.id))
})
