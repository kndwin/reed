import { defineConfig } from "oxlint"
import * as RuleOxlint from "@kndwin/rule/RuleOxlint"
import config from "./rule.config.ts"

export default defineConfig(
  await RuleOxlint.make(config, {
    plugins: ["typescript", "unicorn", "oxc", "import"],
    categories: { correctness: "error", suspicious: "warn" },
    rules: {
      "typescript/no-explicit-any": "off",
      "import/no-unassigned-import": "off",
      eqeqeq: "error",
      "no-underscore-dangle": ["warn", { allow: ["_tag"] }]
    }
  })
)
