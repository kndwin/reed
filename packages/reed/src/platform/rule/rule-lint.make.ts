import type {
  AstNode as AstNodeType,
  BuiltinLint as BuiltinLintType,
  BuiltinOptions as BuiltinOptionsType,
  CheckContext as CheckContextType,
  CheckLint as CheckLintType,
  CommentSchema,
  PatternLint as PatternLintType,
  PatternRule as PatternRuleType,
  RuleLint as RuleLintType,
  TreeContext as TreeContextType,
  TreeFindingSchema,
  TreeLint as TreeLintType,
  Visitors as VisitorsType
} from "./rule-lint.schema.ts"

export type AstNode = AstNodeType

export type Comment = typeof CommentSchema.Type

export type CheckContext = CheckContextType

export type Visitors = VisitorsType

export type TreeContext = TreeContextType

export type TreeFinding = typeof TreeFindingSchema.Type

export type PatternRule = PatternRuleType

export type BuiltinOptions = BuiltinOptionsType

export type BuiltinLint = BuiltinLintType

export type PatternLint = PatternLintType

export type CheckLint = CheckLintType

export type TreeLint = TreeLintType

export type RuleLint = RuleLintType

export type Input =
  | { readonly id: string; readonly message: string; readonly builtin: string; readonly options?: BuiltinOptions }
  | { readonly id: string; readonly message: string; readonly pattern: PatternRule }
  | { readonly id: string; readonly message: string; readonly check: (ctx: CheckContext) => Visitors }
  | {
      readonly id: string
      readonly message: string
      readonly tree: (ctx: TreeContext) => ReadonlyArray<string | TreeFinding>
    }

export const make = (input: Input): RuleLint => {
  const base = { _tag: "RuleLint" as const, id: input.id, message: input.message }
  if ("builtin" in input) {
    return { ...base, engine: "builtin", builtin: input.builtin, options: input.options ?? "error" }
  }
  if ("pattern" in input) {
    return { ...base, engine: "pattern", pattern: input.pattern }
  }
  if ("check" in input) {
    return { ...base, engine: "check", check: input.check }
  }
  return { ...base, engine: "tree", tree: input.tree }
}
