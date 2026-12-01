import type { RuleDescription } from "./rule-description.make.ts"
import type { RuleFileKind } from "./rule-file-kind.make.ts"
import type { RuleLint } from "./rule-lint.make.ts"

export interface Rule {
  readonly _tag: "Rule"
  readonly id: string
  readonly description: RuleDescription
  readonly fileKinds: ReadonlyArray<RuleFileKind>
  readonly appliesTo: ReadonlyArray<RuleFileKind> | undefined
  readonly linting: ReadonlyArray<RuleLint>
}

export interface Input {
  readonly id: string
  readonly description: RuleDescription
  readonly fileKinds?: ReadonlyArray<RuleFileKind>
  readonly appliesTo?: ReadonlyArray<RuleFileKind>
  readonly linting?: ReadonlyArray<RuleLint>
}

export const make = (input: Input): Rule => ({
  _tag: "Rule",
  id: input.id,
  description: input.description,
  fileKinds: input.fileKinds ?? [],
  appliesTo: input.appliesTo,
  linting: input.linting ?? []
})
