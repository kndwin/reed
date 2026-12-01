import { UiSchema } from "@effect/ui"
import { Schema } from "effect"
import { ModeSchema } from "./app-search.schema.ts"
import { AppRoute } from "./app.route.ts"

export const AppPropsSchema = Schema.Struct({ route: AppRoute, initialSystem: ModeSchema })

export const AppModelSchema = Schema.Struct({
  route: AppRoute,
  menu: Schema.Boolean,
  copied: Schema.Boolean,
  system: ModeSchema
})
export type AppModel = typeof AppModelSchema.Type

export const AppMessageSchema = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
  PressedMode: {},
  ChangedSystemMode: { mode: ModeSchema },
  ToggledMenu: {},
  PressedCopyPage: {},
  CopiedPage: {},
  CopyPageFailed: {},
  ClearedCopiedPage: {}
})
