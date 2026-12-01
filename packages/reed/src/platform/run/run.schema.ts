import { Schema } from "effect"

export const SourceSchema = Schema.Struct({ file: Schema.String, code: Schema.String })
