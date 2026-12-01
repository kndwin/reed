export interface RuleFileKindExports {
  readonly functions?: RegExp | undefined
  readonly all?: RegExp | undefined
  readonly expected: string
}

export interface RuleFileKind {
  readonly _tag: "RuleFileKind"
  readonly suffix?: string | undefined
  readonly name?: string | undefined
  readonly pure: boolean
  readonly test: boolean
  readonly tested?: "colocated" | undefined
  readonly exports?: RuleFileKindExports | undefined
}

export interface Input {
  readonly suffix?: string
  readonly name?: string
  readonly pure?: boolean
  readonly test?: boolean
  readonly tested?: "colocated"
  readonly exports?: RuleFileKindExports
}

export const make = (input: Input): RuleFileKind => ({
  _tag: "RuleFileKind",
  suffix: input.suffix,
  name: input.name,
  pure: input.pure ?? false,
  test: input.test ?? false,
  tested: input.tested,
  exports: input.exports
})
