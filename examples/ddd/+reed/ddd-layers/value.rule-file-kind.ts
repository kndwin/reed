import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ValueFileKind = RuleFileKind.make({
  suffix: ".value.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*$/, expected: "a PascalCase value object" }
})
