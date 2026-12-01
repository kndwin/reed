import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const HttpApiFileKind = RuleFileKind.make({
  suffix: ".http-api.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*(Group|Api)$/, expected: "…Group or …Api" }
})
