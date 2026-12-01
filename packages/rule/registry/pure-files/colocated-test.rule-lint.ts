import * as RuleLint from "@kndwin/rule/RuleLint"

export const ColocatedTestLint = RuleLint.make({
  id: "colocated-test",
  message: "Add a colocated test next to this file (x.pure.ts → x.pure.test.ts).",
  tree: ({ files, kindOf }) =>
    files.filter((file) => kindOf(file)?.tested === "colocated" && !files.includes(file.replace(/\.ts$/, ".test.ts")))
})
