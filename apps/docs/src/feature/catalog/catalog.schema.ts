import { Schema } from "effect"

export const SourceFileSchema = Schema.Struct({ path: Schema.String, code: Schema.String })
export type SourceFile = typeof SourceFileSchema.Type

export const RuleOriginSchema = Schema.Struct({
  folder: Schema.String,
  group: Schema.String,
  addable: Schema.Boolean
})
export type RuleOrigin = typeof RuleOriginSchema.Type
