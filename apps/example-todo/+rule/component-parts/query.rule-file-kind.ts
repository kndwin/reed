import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const QueryFileKind = RuleFileKind.make({
  suffix: ".query.ts",
  exports: { all: /^[A-Z]\w*(Query|Tag)$/, expected: "…Query, or …Tag for an invalidation tag" }
})
