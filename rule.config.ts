import * as RuleConfig from "@kndwin/rule/RuleConfig"

export default RuleConfig.make({
  workspace: {
    roots: ["packages/*", "apps/docs", "apps/example-todo/*"],
    sourceDirs: ["src", "test"],
    ignore: ["apps/docs/src/components/**"]
  },
  layout: {
    src: ["main.ts", "feature/<name>/**", "platform/<name>/**"],
    features: { isolated: true },
    naming: "kebab-case"
  },
  fileKinds: { strict: true, conflicts: "nested-wins" },
  rules: { examples: "every-lint-flagged" }
})
