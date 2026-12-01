import { Schema } from "effect"

export const AddOptionsSchema = Schema.Struct({
  root: Schema.String,
  ids: Schema.Array(Schema.String),
  to: Schema.String,
  force: Schema.Boolean
})
