import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const RepositoryFileKind = RuleFileKind.make({
  suffix: ".repository.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Repository$/, expected: "…Repository" }
})
