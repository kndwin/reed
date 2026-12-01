import { UiSchema } from "@effect/ui"
import { Schema } from "effect"
import { AppRoute } from "./app.route.ts"

export const AppPropsSchema = Schema.Struct({ route: AppRoute })

export const AppModelSchema = Schema.Struct({ route: AppRoute, menu: Schema.Boolean, copied: Schema.Boolean })
export type AppModel = typeof AppModelSchema.Type

export const AppMessageSchema = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
  PressedMode: {},
  ToggledMenu: {},
  PressedCopyPage: {},
  CopiedPage: {},
  CopyPageFailed: {},
  ClearedCopiedPage: {}
})
