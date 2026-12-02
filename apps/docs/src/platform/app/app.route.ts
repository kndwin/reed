import { Route } from "@effect/ui"
import { Option, Schema } from "effect"
import { AppSearchSchema } from "./app-search.schema.ts"

export const HomeRoute = Route.make("/", { search: AppSearchSchema.fields })

export const GuideRoute = Route.make("/guide/:id", {
  params: { id: Schema.String },
  search: AppSearchSchema.fields
})

export const ExampleRoute = Route.make("/examples/:id", {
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

const defaultSearch = Schema.decodeUnknownSync(AppSearchSchema)({})

const getSearch = (search: unknown) =>
  Option.getOrElse(Schema.decodeUnknownOption(AppSearchSchema)(search), () => defaultSearch)

export const AppRoute = Route.union(
  {
    Home: HomeRoute,
    Guide: GuideRoute,
    Example: ExampleRoute,
    Rule: RuleRoute,
    Reference: ReferenceRoute,
    NotFound: Route.make("/*", { search: AppSearchSchema.fields })
  },
  Route.redirect("/guide/overview", (_params, search) => ({ _tag: "Home", params: {}, search: getSearch(search) })),
  Route.redirect("/guide/introduction", (_params, search) => ({ _tag: "Home", params: {}, search: getSearch(search) }))
)
export type AppRoute = typeof AppRoute.Type
