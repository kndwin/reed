import { Predicate, Schema } from "effect"
import type { RuleFileKindSchema } from "./rule-file-kind.schema.ts"

export const CommentSchema = Schema.Struct({ value: Schema.String, start: Schema.Number, end: Schema.Number })

export const TreeFindingSchema = Schema.Struct({ file: Schema.String, message: Schema.optional(Schema.String) })

export const RuleLintBaseSchema = Schema.Struct({
  _tag: Schema.Literal("RuleLint"),
  id: Schema.String,
  message: Schema.String
})

export interface AstNode extends Readonly<Record<string, any>> {
  readonly type: string
  readonly start: number
  readonly end: number
  readonly parent?: AstNode | undefined
}

export interface CheckContext {
  readonly filename: string
  readonly kind: typeof RuleFileKindSchema.Type | undefined
  readonly comments: () => ReadonlyArray<typeof CommentSchema.Type>
  readonly report: (node: AstNode, message?: string) => void
}

export type Visitors = Readonly<Record<string, (node: any) => void>>

export interface TreeContext {
  readonly files: ReadonlyArray<string>
  readonly kindOf: (file: string) => typeof RuleFileKindSchema.Type | undefined
}

export type PatternRule = Readonly<Record<string, unknown>>

export type BuiltinOptions = string | readonly [string, ...ReadonlyArray<unknown>]

export interface BuiltinLint extends Readonly<typeof RuleLintBaseSchema.Type> {
  readonly engine: "builtin"
  readonly builtin: string
  readonly options: BuiltinOptions
}

export interface PatternLint extends Readonly<typeof RuleLintBaseSchema.Type> {
  readonly engine: "pattern"
  readonly pattern: PatternRule
}

export interface CheckLint extends Readonly<typeof RuleLintBaseSchema.Type> {
  readonly engine: "check"
  readonly check: (ctx: CheckContext) => Visitors
}

export interface TreeLint extends Readonly<typeof RuleLintBaseSchema.Type> {
  readonly engine: "tree"
  readonly tree: (ctx: TreeContext) => ReadonlyArray<string | typeof TreeFindingSchema.Type>
}

export type RuleLint = BuiltinLint | PatternLint | CheckLint | TreeLint

export const RuleLintSchema = Schema.declare(
  (u: unknown): u is RuleLint => Predicate.hasProperty(u, "_tag") && u._tag === "RuleLint"
)
