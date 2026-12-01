import { join } from "node:path"
import { runRuleTests } from "../src/feature/vitest/rule-vitest.build.ts"

await runRuleTests({ cwd: join(import.meta.dirname, "..", "..", "..") })
