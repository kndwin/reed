import { Head, Router, Subscription } from "@effect/ui"
import { Match, Stream } from "effect"
import { Html, HtmlHead } from "@effect/ui/html"
import { notFoundTitle, pages } from "./app.constant.ts"
import { getMode } from "./app.pure.ts"
import { AppRoute } from "./app.route.ts"
import { AppMessageSchema, AppModelSchema, AppPropsSchema } from "./app.schema.ts"
import { update } from "./app.update.ts"
import { view } from "./app.view.ts"

const getTitle = (id: string): string =>
  Match.value(pages.find((page) => page.id === id)).pipe(
    Match.when(undefined, () => notFoundTitle),
    Match.orElse((page) => `${page.title} · reed`)
  )

const getModeOf = (dark: boolean) =>
  Match.value(dark).pipe(
    Match.when(true, () => "dark" as const),
    Match.orElse(() => "light" as const)
  )

const systemModes = Stream.suspend(() =>
  Stream.fromEventListener<MediaQueryListEvent>(globalThis.matchMedia("(prefers-color-scheme: dark)"), "change")
).pipe(Stream.map((event) => AppMessageSchema.ChangedSystemMode({ mode: getModeOf(event.matches) })))

const demoTicks = Stream.tick("4 seconds").pipe(
  Stream.drop(1),
  Stream.map(() => AppMessageSchema.TickedDemo())
)

export const AppDef = Html.component({
  name: "App",
  props: AppPropsSchema,
  model: AppModelSchema,
  message: AppMessageSchema
})

export const App = AppDef.make({
  init: ($) => ({
    route: $.props.route,
    menu: false,
    copied: false,
    system: $.props.initialSystem,
    playing: $.props.route._tag === "Home" && $.props.route.search.step === undefined
  }),
  update: update(AppDef),
  subscriptions: AppDef.subscriptions(({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessageSchema.ChangedRoute({ route })),
    Subscription.make("system-mode", systemModes),
    model.playing && model.route._tag === "Home" && Subscription.make("demo-ticks", demoTicks)
  ]),
  head: ({ model }) => [
    HtmlHead.meta({
      name: "color-scheme",
      content: getMode({ chosen: model.route.search.mode, system: model.system })
    }),
    HtmlHead.htmlData("data-menu", (model.menu && "open") || "closed"),
    Head.title(
      AppRoute.match(model.route, {
        Home: () => "reed · conventions as code",
        Guide: ({ params }) => getTitle(params.id),
        Example: ({ params }) => getTitle(params.id),
        Rule: ({ params }) => getTitle(params.id),
        Reference: ({ params }) => getTitle(params.id),
        NotFound: () => notFoundTitle
      })
    )
  ],
  view: view(AppDef)
})
