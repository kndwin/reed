import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const ViewFileKind = RuleFileKind.make({
  suffix: ".view.ts",
  pure: true,
  exports: { all: /^view$/, expected: "view" }
})
