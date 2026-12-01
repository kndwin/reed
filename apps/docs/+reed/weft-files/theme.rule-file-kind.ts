import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ThemeFileKind = RuleFileKind.make({
  suffix: ".theme.ts",
  exports: { all: /^[a-z]\w*$/, expected: "after the theme, in camelCase" }
})
