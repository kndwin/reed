import { Route } from "@effect/ui"
import { Schema } from "effect"
import { AppSearchSchema } from "./app-search.schema.ts"

export const HomeRoute = Route.make("/", { search: AppSearchSchema.fields })

export const GuideRoute = Route.make("/guide/:id", {
  params: { id: Schema.String },
  search: AppSearchSchema.fields
})

export const RuleRoute = Route.make("/rules/:id", {
  params: { id: Schema.String },
  search: AppSearchSchema.fields
})

export const ReferenceRoute = Route.make("/reference/:id", {
  params: { id: Schema.String },
  search: AppSearchSchema.fields
})

export const AppRoute = Route.union({
  Home: HomeRoute,
  Guide: GuideRoute,
  Rule: RuleRoute,
  Reference: ReferenceRoute,
  NotFound: Route.make("/*", { search: AppSearchSchema.fields })
})
export type AppRoute = typeof AppRoute.Type
