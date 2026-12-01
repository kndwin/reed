import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const SchemaFileKind = RuleFileKind.make({
  suffix: ".schema.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*(Schema|Error)$/, expected: "…Schema, or …Error for a tagged error" }
})
