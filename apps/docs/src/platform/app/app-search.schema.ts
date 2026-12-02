import { Schema } from "effect"

export const ModeSchema = Schema.Literals(["light", "dark"])
export type Mode = typeof ModeSchema.Type

export const AppSearchSchema = Schema.Struct({
  mode: Schema.optionalKey(ModeSchema),
  file: Schema.optionalKey(Schema.String),
  step: Schema.optionalKey(Schema.String)
})
export type AppSearch = typeof AppSearchSchema.Type

export const ModeInputSchema = Schema.Struct({ mode: ModeSchema })

export const ModeChoiceInputSchema = Schema.Struct({ chosen: Schema.UndefinedOr(ModeSchema), system: ModeSchema })
