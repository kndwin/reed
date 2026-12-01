import { describe, expect, it } from "vitest"
import { loadWorkspace } from "../../platform/workspace/workspace.build.ts"
import { runStaleDocs } from "../docs/docs.build.ts"
import { runCoverage, runExamples } from "../examples/examples.build.ts"

const getExampleName = (rule: string, expected: string | undefined, title: string | undefined, index: number) => {
  const name = title ?? `example ${index + 1}`
  if (expected === undefined) {
    return `✅ ${name}`
  }
  return `❌ ${name} → ${rule}/${expected}`
}

export const runRuleTests = async (options: { readonly cwd?: string } = {}): Promise<void> => {
  const workspace = await loadWorkspace(options.cwd ?? process.cwd())
  const { ruleSet } = workspace

  describe("workspace", () => {
    it("has every rule where rule.config.ts expects it", () => {
      expect(workspace.problems).toEqual([])
    })
    it.runIf(ruleSet.config.rules.docs)("has up-to-date generated docs (run `rule docs`)", () => {
      expect(runStaleDocs(workspace)).toEqual([])
    })
  })

  for (const loaded of ruleSet.rules) {
    describe(`${loaded.rule.id} (${loaded.file})`, () => {
      const results = runExamples(ruleSet, loaded)
      for (const result of results) {
        it(getExampleName(loaded.rule.id, result.expected, result.example.title, result.index), () => {
          expect(result.ok, JSON.stringify(result.findings, null, 2)).toBe(true)
        })
      }
      if (ruleSet.config.rules.examples === "every-lint-flagged") {
        for (const coverage of runCoverage(loaded, results)) {
          it(`has a bad example that triggers ${loaded.rule.id}/${coverage.lint}`, () => {
            expect(coverage.ok).toBe(true)
          })
        }
      }
    })
  }
}
