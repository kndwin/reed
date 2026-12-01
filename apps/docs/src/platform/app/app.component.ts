import { Head, Router } from "@effect/ui"
import { Html, HtmlHead } from "@effect/ui/html"
import { AppRoute } from "./app.route.ts"
import { AppMessageSchema, AppModelSchema, AppPropsSchema } from "./app.schema.ts"
import { update } from "./app.update.ts"
import { view } from "./app.view.ts"

export const AppDef = Html.component({
  name: "App",
  props: AppPropsSchema,
  model: AppModelSchema,
  message: AppMessageSchema
})

export const App = AppDef.make({
  init: ($) => ({ route: $.props.route, menu: false }),
  update: update(AppDef),
  subscriptions: AppDef.subscriptions(({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessageSchema.ChangedRoute({ route }))
  ]),
  head: ({ model }) => [
    HtmlHead.meta({ name: "color-scheme", content: model.route.search.mode }),
    HtmlHead.htmlData("data-menu", (model.menu && "open") || "closed"),
    Head.title("rule docs")
  ],
  view: view(AppDef)
})
