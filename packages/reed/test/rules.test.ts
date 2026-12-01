import { join } from "node:path"
import { runRuleTests } from "../src/feature/vitest/reed-vitest.build.ts"

await runRuleTests({ cwd: join(import.meta.dirname, "..", "..", "..") })
