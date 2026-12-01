import { Schema } from "effect"
import { ReedConfigSchema } from "../config/reed-config.schema.ts"
import { RuleFileKindSchema } from "../rule/rule-file-kind.schema.ts"
import { RuleSchema } from "../rule/rule.schema.ts"

export const EngineSchema = Schema.Literals(["builtin", "pattern", "check", "tree", "config"])

export const FindingSchema = Schema.Struct({
  rule: Schema.String,
  lint: Schema.String,
  engine: EngineSchema,
  file: Schema.String,
  line: Schema.optionalKey(Schema.Number),
  message: Schema.String
})

export const SourceLocationSchema = Schema.Struct({
  root: Schema.String,
  sourceDir: Schema.String,
  within: Schema.String
})

export const LoadedRuleSchema = Schema.Struct({ rule: RuleSchema, file: Schema.String, scope: Schema.String })

export const RuleSetSchema = Schema.Struct({
  root: Schema.String,
  config: ReedConfigSchema,
  rules: Schema.Array(LoadedRuleSchema)
})

export const KindCandidateSchema = Schema.Struct({ kind: RuleFileKindSchema, depth: Schema.Number })

export const ScopeFileInputSchema = Schema.Struct({ scope: Schema.String, file: Schema.String })

export const ConfigFileInputSchema = Schema.Struct({ config: ReedConfigSchema, file: Schema.String })

export const ConfigFilesInputSchema = Schema.Struct({ config: ReedConfigSchema, files: Schema.Array(Schema.String) })

export const KindInputSchema = Schema.Struct({ kind: RuleFileKindSchema })

export const KindFileInputSchema = Schema.Struct({ kind: RuleFileKindSchema, file: Schema.String })

export const LoadedRuleKindInputSchema = Schema.Struct({
  loaded: LoadedRuleSchema,
  kind: Schema.UndefinedOr(RuleFileKindSchema)
})

export const LoadedRuleFileInputSchema = Schema.Struct({
  loaded: LoadedRuleSchema,
  file: Schema.String,
  kind: Schema.UndefinedOr(RuleFileKindSchema)
})

export const RuleSetFileInputSchema = Schema.Struct({ ruleSet: RuleSetSchema, file: Schema.String })

export const LineInputSchema = Schema.Struct({ text: Schema.String, offset: Schema.Number })
