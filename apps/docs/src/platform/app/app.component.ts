import { Head, Router } from "@effect/ui"
import { Match } from "effect"
import { Html, HtmlHead } from "@effect/ui/html"
import { pages } from "./app.constant.ts"
import { AppRoute } from "./app.route.ts"
import { AppMessageSchema, AppModelSchema, AppPropsSchema } from "./app.schema.ts"
import { update } from "./app.update.ts"
import { view } from "./app.view.ts"

const getTitle = (id: string): string =>
  Match.value(pages.find((page) => page.id === id)).pipe(
    Match.when(undefined, () => "Not found · reed"),
    Match.orElse((page) => `${page.title} · reed`)
  )

export const AppDef = Html.component({
  name: "App",
  props: AppPropsSchema,
  model: AppModelSchema,
  message: AppMessageSchema
})

export const App = AppDef.make({
  init: ($) => ({ route: $.props.route, menu: false, copied: false }),
  update: update(AppDef),
  subscriptions: AppDef.subscriptions(({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessageSchema.ChangedRoute({ route }))
  ]),
  head: ({ model }) => [
    HtmlHead.meta({ name: "color-scheme", content: model.route.search.mode }),
    HtmlHead.htmlData("data-menu", (model.menu && "open") || "closed"),
    Head.title(
      AppRoute.match(model.route, {
        Home: () => "reed · conventions as code",
        Guide: ({ params }) => getTitle(params.id),
        Rule: ({ params }) => getTitle(params.id),
        Reference: ({ params }) => getTitle(params.id),
        NotFound: () => "Not found · reed"
      })
    )
  ],
  view: view(AppDef)
})
