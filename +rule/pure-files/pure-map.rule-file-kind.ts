import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const PureMapFileKind = RuleFileKind.make({
  suffix: ".pure.map.ts",
  pure: true,
  tested: "colocated",
  exports: { functions: /^map[A-Z]\w*To[A-Z]\w*$/, expected: "mapXToY" }
})
