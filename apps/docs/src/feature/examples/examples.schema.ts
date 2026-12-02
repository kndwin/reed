import { Schema } from "effect"

export const ExamplePathInputSchema = Schema.Struct({ path: Schema.String })

export const WorkspaceFilesInputSchema = Schema.Struct({
  sources: Schema.Record(Schema.String, Schema.String),
  notes: Schema.Record(Schema.String, Schema.String),
  workspace: Schema.String,
  skip: Schema.Array(Schema.String)
})
