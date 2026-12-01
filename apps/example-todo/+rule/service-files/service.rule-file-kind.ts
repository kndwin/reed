import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const ServiceFileKind = RuleFileKind.make({
  suffix: ".service.ts",
  exports: { all: /^[A-Z]\w*$/, expected: "a PascalCase service" }
})
