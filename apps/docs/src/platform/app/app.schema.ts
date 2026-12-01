import { UiSchema } from "@effect/ui"
import { Schema } from "effect"
import { PageSchema } from "../content/content.schema.ts"
import { AppSearchSchema, ModeSchema } from "./app-search.schema.ts"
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

export const RouteInputSchema = Schema.Struct({ route: AppRoute })

export const PageRouteInputSchema = Schema.Struct({ page: PageSchema, search: AppSearchSchema })

export const AllPagesInputSchema = Schema.Struct({ all: Schema.Array(PageSchema) })

export const ShellInputSchema = Schema.Struct({ shell: Schema.String })

export const PageShellInputSchema = Schema.Struct({ page: PageSchema, shell: Schema.String })

export const ShellFilesInputSchema = Schema.Struct({ all: Schema.Array(PageSchema), shell: Schema.String })

export const RedirectsInputSchema = Schema.Struct({
  redirects: Schema.Array(Schema.Struct({ from: Schema.String, to: Schema.String }))
})
