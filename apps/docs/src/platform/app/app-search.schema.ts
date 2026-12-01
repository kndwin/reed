import { Schema } from "effect"

export const ModeSchema = Schema.Literals(["light", "dark"])
export type Mode = typeof ModeSchema.Type

export const AppSearchSchema = Schema.Struct({
  mode: Schema.optionalKey(ModeSchema)
})
export type AppSearch = typeof AppSearchSchema.Type
