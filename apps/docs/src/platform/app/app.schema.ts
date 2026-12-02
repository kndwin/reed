import { UiSchema } from "effect/ui"
import { Schema } from "effect"
import { PageSchema } from "../content/content.schema.ts"
import { AppSearchSchema, ModeSchema } from "./app-search.schema.ts"
import { AppRoute } from "./app.route.ts"

export const AppPropsSchema = Schema.Struct({ route: AppRoute, initialSystem: ModeSchema })

export const AppModelSchema = Schema.Struct({
  route: AppRoute,
  menu: Schema.Boolean,
  copied: Schema.Boolean,
  system: ModeSchema,
  folders: Schema.Record(Schema.String, Schema.Boolean)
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
  ClearedCopiedPage: {},
  PressedExplorerFile: { file: Schema.String },
  PressedDemoStep: { step: Schema.String },
  ToggledFolder: { path: Schema.String, open: Schema.Boolean },
  PressedSessionFile: { path: Schema.String }
})

export const RouteInputSchema = Schema.Struct({ route: AppRoute })

export const PageRouteInputSchema = Schema.Struct({ page: PageSchema, search: AppSearchSchema })
