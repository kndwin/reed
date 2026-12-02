import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const UseCaseFileKind = RuleFileKind.make({
  suffix: ".use-case.ts",
  exports: { all: /^[a-z]\w*$/, expected: "a camelCase use case, such as placeOrder" }
})
