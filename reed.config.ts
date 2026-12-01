import * as ReedConfig from "@kndwin/reed/ReedConfig"

export default ReedConfig.make({
  workspace: {
    roots: ["packages/*", "apps/docs", "apps/example-todo/*", "tools/*"],
    sourceDirs: ["src", "test"],
    include: ["**/*.config.ts", "**/alchemy.run.ts", "**/+reed/**/*.ts", "packages/reed/registry/**/*.ts"],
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
