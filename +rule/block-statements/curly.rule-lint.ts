import * as RuleLint from "@kndwin/rule/RuleLint"

export const CurlyLint = RuleLint.make({
  id: "curly",
  message: "An if or else body is always a block, even for one statement.",
  builtin: "curly",
  options: ["error", "all"]
})
