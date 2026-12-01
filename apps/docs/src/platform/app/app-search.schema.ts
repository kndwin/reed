import { Effect, Schema } from "effect"

export const ModeSchema = Schema.Literals(["light", "dark"])
export type Mode = typeof ModeSchema.Type

export const AppSearchSchema = Schema.Struct({
  mode: ModeSchema.pipe(Schema.withDecodingDefaultKey(Effect.succeed("light" as const)))
})
