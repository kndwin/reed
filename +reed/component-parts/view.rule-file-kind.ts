import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ViewFileKind = RuleFileKind.make({
  suffix: ".view.ts",
  pure: true,
  exports: { all: /^view$/, expected: "view" }
})
