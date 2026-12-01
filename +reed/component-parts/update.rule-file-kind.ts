import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const UpdateFileKind = RuleFileKind.make({
  suffix: ".update.ts",
  pure: true,
  exports: { all: /^update$/, expected: "update" }
})
