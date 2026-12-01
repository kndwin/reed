import { Schema } from "effect"

export const ReedViteOptionsSchema = Schema.Struct({
  root: Schema.optionalKey(Schema.String),
  base: Schema.optionalKey(Schema.String)
})
