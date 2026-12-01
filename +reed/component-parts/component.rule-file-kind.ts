import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ComponentFileKind = RuleFileKind.make({
  suffix: ".component.ts",
  exports: { all: /^[A-Z]\w*$/, expected: "a PascalCase component or definition" }
})
