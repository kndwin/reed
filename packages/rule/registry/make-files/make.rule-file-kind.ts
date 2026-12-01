import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const MakeFileKind = RuleFileKind.make({
  suffix: ".make.ts",
  pure: true,
  exports: { functions: /^(make([A-Z]\w*)?|Service)$/, expected: "make, make… or Service" }
})
