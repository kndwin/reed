import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const AdapterFileKind = RuleFileKind.make({
  suffix: ".adapter.ts",
  exports: { all: /^[A-Z]\w*Live$/, expected: "…Live, a Layer for a port" }
})
