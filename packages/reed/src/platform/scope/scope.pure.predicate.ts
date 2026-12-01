import picomatch from "picomatch"
import type { ReedConfig } from "../config/reed-config.make.ts"
import type { RuleFileKind } from "../rule/rule-file-kind.make.ts"
import type { LoadedRule } from "./scope.make.ts"

export const isInScope = ({ scope, file }: { readonly scope: string; readonly file: string }): boolean =>
  scope === "" || file.startsWith(`${scope}/`)

export const isIgnored = ({ config, file }: { readonly config: ReedConfig; readonly file: string }): boolean =>
  config.workspace.ignore.length > 0 && picomatch.isMatch(file, [...config.workspace.ignore], { dot: true })

export const isIncluded = ({ config, file }: { readonly config: ReedConfig; readonly file: string }): boolean =>
  config.workspace.include.length > 0 &&
  /\.tsx?$/.test(file) &&
  !isIgnored({ config, file }) &&
  picomatch.isMatch(file, [...config.workspace.include], { dot: true })

export const isKindMatch = ({ kind, file }: { readonly kind: RuleFileKind; readonly file: string }): boolean => {
  const name = file.split("/").at(-1) ?? ""
  if (kind.name !== undefined) {
    return name === kind.name
  }
  return kind.suffix !== undefined && name.endsWith(kind.suffix) && name.length > kind.suffix.length
}

export const isRuleFor = ({
  loaded,
  file,
  kind
}: {
  readonly loaded: LoadedRule
  readonly file: string
  readonly kind: RuleFileKind | undefined
}): boolean => isInScope({ scope: loaded.scope, file }) && isRuleForKind({ loaded, kind })

export const isRuleForKind = ({
  loaded,
  kind
}: {
  readonly loaded: LoadedRule
  readonly kind: RuleFileKind | undefined
}): boolean => {
  if (loaded.rule.appliesTo !== undefined) {
    return kind !== undefined && loaded.rule.appliesTo.includes(kind)
  }
  if (loaded.rule.linting.length === 0) {
    return kind !== undefined && loaded.rule.fileKinds.includes(kind)
  }
  return true
}
