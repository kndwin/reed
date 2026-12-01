import picomatch from "picomatch"
import type {
  ConfigFileInputSchema,
  KindFileInputSchema,
  LoadedRuleFileInputSchema,
  LoadedRuleKindInputSchema,
  ScopeFileInputSchema
} from "./scope.schema.ts"

export const isInScope = ({ scope, file }: typeof ScopeFileInputSchema.Type): boolean =>
  scope === "" || file.startsWith(`${scope}/`)

export const isIgnored = ({ config, file }: typeof ConfigFileInputSchema.Type): boolean =>
  config.workspace.ignore.length > 0 && picomatch.isMatch(file, [...config.workspace.ignore], { dot: true })

export const isIncluded = ({ config, file }: typeof ConfigFileInputSchema.Type): boolean =>
  config.workspace.include.length > 0 &&
  /\.tsx?$/.test(file) &&
  !isIgnored({ config, file }) &&
  picomatch.isMatch(file, [...config.workspace.include], { dot: true })

export const isKindMatch = ({ kind, file }: typeof KindFileInputSchema.Type): boolean => {
  const name = file.split("/").at(-1) ?? ""
  if (kind.name !== undefined) {
    return name === kind.name
  }
  return kind.suffix !== undefined && name.endsWith(kind.suffix) && name.length > kind.suffix.length
}

export const isRuleFor = ({ loaded, file, kind }: typeof LoadedRuleFileInputSchema.Type): boolean =>
  isInScope({ scope: loaded.scope, file }) && isRuleForKind({ loaded, kind })

export const isRuleForKind = ({ loaded, kind }: typeof LoadedRuleKindInputSchema.Type): boolean => {
  if (loaded.rule.appliesTo !== undefined) {
    return kind !== undefined && loaded.rule.appliesTo.includes(kind)
  }
  if (loaded.rule.linting.length === 0) {
    return kind !== undefined && loaded.rule.fileKinds.includes(kind)
  }
  return true
}
