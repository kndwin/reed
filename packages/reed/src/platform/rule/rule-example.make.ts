import type { RuleLint } from "./rule-lint.make.ts"

export interface RuleExample {
  readonly _tag: "RuleExample"
  readonly title: string | undefined
  readonly file: string | undefined
  readonly code: string | undefined
  readonly files: ReadonlyArray<string> | undefined
  readonly flags: RuleLint | undefined
}

export type Input =
  | {
      readonly title?: string
      readonly file?: string
      readonly code: string
      readonly flags?: RuleLint
    }
  | {
      readonly title?: string
      readonly files: ReadonlyArray<string>
      readonly flags?: RuleLint
    }

const getIndent = (line: string): number => line.length - line.trimStart().length

const getDedented = (code: string): string => {
  if (!code.startsWith("\n")) {
    return code
  }
  const lines = code
    .slice(1)
    .replace(/\n[ \t]*$/, "")
    .split("\n")
  const indent = Math.min(...lines.filter((line) => line.trim() !== "").map(getIndent))
  return lines.map((line) => line.slice(indent)).join("\n")
}

export const make = (input: Input): RuleExample => {
  const base = { _tag: "RuleExample" as const, title: input.title, flags: input.flags }
  if ("files" in input) {
    return { ...base, file: undefined, code: undefined, files: input.files }
  }
  return { ...base, file: input.file, code: getDedented(input.code), files: undefined }
}
