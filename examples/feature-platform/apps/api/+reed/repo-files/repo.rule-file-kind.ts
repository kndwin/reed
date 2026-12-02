import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const RepoFileKind = RuleFileKind.make({
  suffix: ".repo.ts",
  exports: { all: /^[A-Z]\w*Repo$/, expected: "…Repo" }
})
