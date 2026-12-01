import * as RuleConfig from "@kndwin/rule/RuleConfig"

export default RuleConfig.make({
  workspace: {
    roots: ["packages/*"],
    sourceDirs: ["src", "test"]
  },
  layout: {
    src: ["feature/<name>/**", "platform/<name>/**"],
    features: { isolated: false },
    naming: "kebab-case"
  },
  fileKinds: { strict: true, conflicts: "nested-wins" },
  rules: { examples: "every-lint-flagged", docs: true }
})
