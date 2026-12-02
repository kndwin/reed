import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const EntityFileKind = RuleFileKind.make({
  suffix: ".entity.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*$/, expected: "a PascalCase entity" }
})
