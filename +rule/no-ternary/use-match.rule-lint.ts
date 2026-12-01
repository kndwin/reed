import * as RuleLint from "@kndwin/rule/RuleLint"

export const NoTernaryLint = RuleLint.make({
  id: "use-match",
  message: "No ternaries. Branch with Match from effect.",
  builtin: "no-ternary"
})
