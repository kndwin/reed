import * as RuleConfig from "@kndwin/rule/RuleConfig"

export default RuleConfig.make({
  workspace: { roots: ["packages/*", "apps/*"], sourceDirs: ["src", "test"] },
  layout: { src: ["main.ts", "feature/<name>/**", "platform/<name>/**"], features: { isolated: true } }
})
