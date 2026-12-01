import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const FragmentFileKind = RuleFileKind.make({
  suffix: ".fragment.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*$/, expected: "a PascalCase fragment" }
})
