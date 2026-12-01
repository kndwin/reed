import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const ThemeFileKind = RuleFileKind.make({
  suffix: ".theme.ts",
  exports: { all: /^[a-z]\w*$/, expected: "after the theme, in camelCase" }
})
