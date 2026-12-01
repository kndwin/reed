import type { RuleFileKind } from "../../platform/rule/rule-file-kind.make.ts"
import type { RuleLint } from "../../platform/rule/rule-lint.make.ts"
import type { LoadedRule } from "../../platform/scope/scope.make.ts"
import { getDocPath, getGovernedFiles, getKind, getRulesForFile } from "../../platform/scope/scope.pure.ts"
import { isInScope } from "../../platform/scope/scope.pure.predicate.ts"
import { loadWorkspace } from "../../platform/workspace/workspace.build.ts"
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

export const loadDevState = async (cwd: string) => {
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
      doc: (loaded === configRule && "+rule/config/config.md") || getDocPath({ loaded }),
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
