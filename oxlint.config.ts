import { defineConfig } from "oxlint"
import * as ReedOxlint from "@kndwin/reed/ReedOxlint"
import config from "./reed.config.ts"

export default defineConfig(
  await ReedOxlint.make(config, {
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
