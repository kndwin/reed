import { spawn } from "node:child_process"
import { join } from "node:path"
import type { RuleFileKind } from "../rule/rule-file-kind.make.ts"
import type { RuleLint } from "../rule/rule-lint.make.ts"
import type { LoadedRule } from "../scope/scope.make.ts"
import { getGovernedFiles, getKind, getRulesForFile } from "../scope/scope.pure.ts"
import { isInScope } from "../scope/scope.pure.predicate.ts"
import { loadWorkspace } from "../workspace/workspace.build.ts"
import { runCoverage, runExamples } from "../examples/examples.build.ts"
import { makeLoadedConfigRule, runWorkspace } from "../run/run.build.ts"

const toKind = (kind: RuleFileKind | undefined) => {
  if (kind === undefined) {
    return undefined
  }
  return {
    label: kind.name ?? `*${kind.suffix ?? ""}`,
    pure: kind.pure,
    test: kind.test,
    tested: kind.tested ?? null,
    exports: kind.exports?.expected ?? null
  }
}

const toLint = (lint: RuleLint) => ({
  id: lint.id,
  engine: lint.engine,
  message: lint.message,
  builtin: (lint.engine === "builtin" && lint.builtin) || null,
  pattern: (lint.engine === "pattern" && lint.pattern) || null
})

export const loadState = async (cwd: string) => {
  const workspace = await loadWorkspace(cwd)
  const { ruleSet, files, problems } = workspace
  const governed = getGovernedFiles({ config: ruleSet.config, files })
  const findings = [...problems, ...runWorkspace(ruleSet, files)]
  const configRule = makeLoadedConfigRule(ruleSet)
  const describe = (loaded: LoadedRule, applied: ReadonlyArray<string>) => {
    const examples = (loaded === configRule && []) || runExamples(ruleSet, loaded)
    return {
      id: loaded.rule.id,
      scope: loaded.scope,
      file: loaded.file,
      description: loaded.rule.description.text,
      fileKinds: loaded.rule.fileKinds.map(toKind),
      appliesTo: loaded.rule.appliesTo?.map(toKind) ?? null,
      lints: loaded.rule.linting.map(toLint),
      examples: examples.map((r) => ({
        title: r.example.title ?? null,
        file: r.file,
        code: r.example.code ?? null,
        files: r.example.files ?? null,
        expected: r.expected ?? null,
        ok: r.ok,
        findings: r.findings
      })),
      coverage: (loaded === configRule && []) || runCoverage(loaded, examples),
      files: applied,
      findings: findings.filter((f) => f.rule === loaded.rule.id)
    }
  }
  return {
    root: ruleSet.root,
    config: ruleSet.config,
    rules: [
      describe(configRule, governed),
      ...ruleSet.rules.map((loaded) =>
        describe(
          loaded,
          governed.filter(
            (file) => isInScope({ scope: loaded.scope, file }) && getRulesForFile({ ruleSet, file }).includes(loaded)
          )
        )
      )
    ],
    files: governed.map((file) => ({
      file,
      kind: toKind(getKind({ ruleSet, file })),
      rules: getRulesForFile({ ruleSet, file }).map((loaded) => loaded.rule.id),
      findings: findings.filter((f) => f.file === file)
    })),
    findings
  }
}

export type State = Awaited<ReturnType<typeof loadState>>

export const packageDir = join(import.meta.dirname, "..", "..", "..")
const binPath = join(packageDir, "bin", "reed.ts")

export const runStateProcess = (cwd: string): Promise<string> =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [binPath, "state"], { cwd })
    let out = ""
    let err = ""
    child.stdout.on("data", (d) => (out += d))
    child.stderr.on("data", (d) => (err += d))
    child.on("close", (code) => {
      if (code === 0) {
        resolve(out)
      } else {
        reject(new Error(err || `reed state exited with ${code}`))
      }
    })
  })
