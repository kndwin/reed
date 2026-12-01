import picomatch from "picomatch"
import type { ReedConfig } from "../config/reed-config.make.ts"
import type { RuleFileKind } from "../rule/rule-file-kind.make.ts"
import * as RuleFileKindModule from "../rule/rule-file-kind.make.ts"
import type { LoadedRule, RuleSet } from "./scope.make.ts"
import { isIgnored, isIncluded, isInScope, isKindMatch, isRuleFor } from "./scope.pure.predicate.ts"
import type { SourceLocationSchema } from "./scope.schema.ts"

const sourceExtension = /\.tsx?$/

export const getSourceLocation = ({
  config,
  file
}: {
  readonly config: ReedConfig
  readonly file: string
}): typeof SourceLocationSchema.Type | undefined => {
  if (!sourceExtension.test(file) || isIgnored({ config, file })) {
    return undefined
  }
  const segments = file.split("/")
  for (let i = 1; i < segments.length - 1; i++) {
    const root = segments.slice(0, i).join("/")
    const sourceDir = segments[i] ?? ""
    if (config.workspace.sourceDirs.includes(sourceDir) && picomatch.isMatch(root, [...config.workspace.roots])) {
      return { root, sourceDir, within: segments.slice(i + 1).join("/") }
    }
  }
  return undefined
}

interface Candidate {
  readonly kind: RuleFileKind
  readonly depth: number
}

const getEntryKinds = ({ config }: { readonly config: ReedConfig }): ReadonlyArray<RuleFileKind> =>
  config.fileKinds.entries.map((name) => RuleFileKindModule.make({ name }))

export const getKindCandidates = ({
  ruleSet,
  file
}: {
  readonly ruleSet: RuleSet
  readonly file: string
}): ReadonlyArray<Candidate> => {
  const fromRules = ruleSet.rules
    .filter((loaded) => isInScope({ scope: loaded.scope, file }))
    .flatMap((loaded) => loaded.rule.fileKinds.map((kind) => ({ kind, depth: loaded.scope.length })))
  const fromEntries = getEntryKinds({ config: ruleSet.config }).map((kind) => ({ kind, depth: -1 }))
  return [...fromEntries, ...fromRules].filter((c) => isKindMatch({ kind: c.kind, file }))
}

const getKindLength = (kind: RuleFileKind): number => (kind.name ?? kind.suffix ?? "").length

export const getKind = ({
  ruleSet,
  file
}: {
  readonly ruleSet: RuleSet
  readonly file: string
}): RuleFileKind | undefined =>
  getKindCandidates({ ruleSet, file }).toSorted(
    (a, b) => getKindLength(b.kind) - getKindLength(a.kind) || b.depth - a.depth
  )[0]?.kind

export const getRulesForFile = ({
  ruleSet,
  file
}: {
  readonly ruleSet: RuleSet
  readonly file: string
}): ReadonlyArray<LoadedRule> => {
  const kind = getKind({ ruleSet, file })
  return ruleSet.rules.filter((loaded) => isRuleFor({ loaded, file, kind }))
}

export const getGovernedFiles = ({
  config,
  files
}: {
  readonly config: ReedConfig
  readonly files: ReadonlyArray<string>
}): ReadonlyArray<string> =>
  files.filter((file) => getSourceLocation({ config, file }) !== undefined || isIncluded({ config, file }))

export const getLine = ({ text, offset }: { readonly text: string; readonly offset: number }): number =>
  text.slice(0, offset).split("\n").length

export const getKindStem = ({ kind }: { readonly kind: RuleFileKind }): string =>
  (kind.name ?? kind.suffix ?? "")
    .replace(/^\./, "")
    .replace(/\.tsx?$/, "")
    .replaceAll(".", "-")
