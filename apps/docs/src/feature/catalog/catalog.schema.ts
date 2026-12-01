import { RuleFileKindSchema } from "@kndwin/reed/RuleFileKindSchema"
import { RuleSchema } from "@kndwin/reed/RuleSchema"
import { Schema } from "effect"

export const SourceFileSchema = Schema.Struct({ path: Schema.String, code: Schema.String })
export type SourceFile = typeof SourceFileSchema.Type

export const RuleOriginSchema = Schema.Struct({
  folder: Schema.String,
  group: Schema.String,
  addable: Schema.Boolean
})
export type RuleOrigin = typeof RuleOriginSchema.Type

export const OriginRuleSchema = Schema.Struct({ rule: RuleSchema, origin: RuleOriginSchema })

export const RepoPathInputSchema = Schema.Struct({ path: Schema.String, base: Schema.String, root: Schema.String })

export const PathInputSchema = Schema.Struct({ path: Schema.String })

export const CategoryInputSchema = Schema.Struct({ rule: RuleSchema })

export const RulesInputSchema = Schema.Struct({
  modules: Schema.Record(Schema.String, Schema.Record(Schema.String, Schema.Unknown))
})

export const SourceFilesInputSchema = Schema.Struct({
  sources: Schema.Record(Schema.String, Schema.String),
  folder: Schema.String
})

export const KindNameInputSchema = Schema.Struct({ kind: RuleFileKindSchema })

export const RulePageInputSchema = Schema.Struct({
  rule: RuleSchema,
  origin: RuleOriginSchema,
  files: Schema.Array(SourceFileSchema)
})

export const CatalogPageInputSchema = Schema.Struct({ rules: Schema.Array(OriginRuleSchema) })
