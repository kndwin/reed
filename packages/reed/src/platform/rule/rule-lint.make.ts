import type { RuleFileKind } from "./rule-file-kind.make.ts"

export interface AstNode {
  readonly type: string
  readonly start: number
  readonly end: number
  readonly parent?: AstNode | undefined
  readonly [key: string]: any
}

export interface Comment {
  readonly value: string
  readonly start: number
  readonly end: number
}

export interface CheckContext {
  readonly filename: string
  readonly kind: RuleFileKind | undefined
  readonly comments: () => ReadonlyArray<Comment>
  readonly report: (node: AstNode, message?: string) => void
}

export type Visitors = Readonly<Record<string, (node: any) => void>>

export interface TreeContext {
  readonly files: ReadonlyArray<string>
  readonly kindOf: (file: string) => RuleFileKind | undefined
}

export interface TreeFinding {
  readonly file: string
  readonly message?: string | undefined
}

export type PatternRule = Readonly<Record<string, unknown>>

export type BuiltinOptions = string | readonly [string, ...ReadonlyArray<unknown>]

interface Base {
  readonly _tag: "RuleLint"
  readonly id: string
  readonly message: string
}

export interface BuiltinLint extends Base {
  readonly engine: "builtin"
  readonly builtin: string
  readonly options: BuiltinOptions
}

export interface PatternLint extends Base {
  readonly engine: "pattern"
  readonly pattern: PatternRule
}

export interface CheckLint extends Base {
  readonly engine: "check"
  readonly check: (ctx: CheckContext) => Visitors
}

export interface TreeLint extends Base {
  readonly engine: "tree"
  readonly tree: (ctx: TreeContext) => ReadonlyArray<string | TreeFinding>
}

export type RuleLint = BuiltinLint | PatternLint | CheckLint | TreeLint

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
