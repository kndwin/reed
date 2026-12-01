import { Schema } from "effect"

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
