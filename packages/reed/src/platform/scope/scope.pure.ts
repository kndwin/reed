import picomatch from "picomatch"
import type { ReedConfig } from "../config/reed-config.make.ts"
import type { RuleFileKind } from "../rule/rule-file-kind.make.ts"
import * as RuleFileKindModule from "../rule/rule-file-kind.make.ts"
import type { LoadedRule } from "./scope.make.ts"
import { isIgnored, isIncluded, isInScope, isKindMatch, isRuleFor } from "./scope.pure.predicate.ts"
import type {
  ConfigFileInputSchema,
  ConfigFilesInputSchema,
  KindCandidateSchema,
  KindInputSchema,
  LineInputSchema,
  RuleSetFileInputSchema,
  SourceLocationSchema
} from "./scope.schema.ts"

const sourceExtension = /\.tsx?$/

export const getSourceLocation = ({
  config,
  file
}: typeof ConfigFileInputSchema.Type): typeof SourceLocationSchema.Type | undefined => {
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

const getEntryKinds = ({ config }: { readonly config: ReedConfig }): ReadonlyArray<RuleFileKind> =>
  config.fileKinds.entries.map((name) => RuleFileKindModule.make({ name }))

export const getKindCandidates = ({
  ruleSet,
  file
}: typeof RuleSetFileInputSchema.Type): ReadonlyArray<typeof KindCandidateSchema.Type> => {
  const fromRules = ruleSet.rules
    .filter((loaded) => isInScope({ scope: loaded.scope, file }))
    .flatMap((loaded) => loaded.rule.fileKinds.map((kind) => ({ kind, depth: loaded.scope.length })))
  const fromEntries = getEntryKinds({ config: ruleSet.config }).map((kind) => ({ kind, depth: -1 }))
  return [...fromEntries, ...fromRules].filter((c) => isKindMatch({ kind: c.kind, file }))
}

const getKindLength = ({ kind }: { readonly kind: RuleFileKind }): number => (kind.name ?? kind.suffix ?? "").length

export const getKind = ({ ruleSet, file }: typeof RuleSetFileInputSchema.Type): RuleFileKind | undefined =>
  getKindCandidates({ ruleSet, file }).toSorted(
    (a, b) => getKindLength({ kind: b.kind }) - getKindLength({ kind: a.kind }) || b.depth - a.depth
  )[0]?.kind

export const getRulesForFile = ({ ruleSet, file }: typeof RuleSetFileInputSchema.Type): ReadonlyArray<LoadedRule> => {
  const kind = getKind({ ruleSet, file })
  return ruleSet.rules.filter((loaded) => isRuleFor({ loaded, file, kind }))
}

export const getGovernedFiles = ({ config, files }: typeof ConfigFilesInputSchema.Type): ReadonlyArray<string> =>
  files.filter((file) => getSourceLocation({ config, file }) !== undefined || isIncluded({ config, file }))

export const getLine = ({ text, offset }: typeof LineInputSchema.Type): number =>
  text.slice(0, offset).split("\n").length

export const getKindStem = ({ kind }: typeof KindInputSchema.Type): string =>
  (kind.name ?? kind.suffix ?? "")
    .replace(/^\./, "")
    .replace(/\.tsx?$/, "")
    .replaceAll(".", "-")
