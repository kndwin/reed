import { Head, Router, Subscription } from "effect/ui"
import { Duration, Effect, Match, Stream } from "effect"
import { Html, HtmlHead } from "effect/ui/html"
import { notFoundTitle, pages } from "./app.constant.ts"
import { getMode } from "./app.pure.ts"
import { getSessionDelay } from "../content/content.pure.ts"
import { landingSession } from "../../feature/guide/landing.constant.ts"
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

const sessionEntries = Match.value(landingSession).pipe(
  Match.tag("Session", (block) => block.entries),
  Match.orElse(() => [])
)

const sessionTicks = (step: number, paused: boolean, home: boolean) => {
  const entry = sessionEntries[step]
  if (entry === undefined || paused || !home) {
    return Stream.empty
  }
  return Stream.fromEffect(
    Effect.sleep(Duration.millis(getSessionDelay({ entry, last: step === sessionEntries.length - 1 })))
  ).pipe(Stream.map(() => AppMessageSchema.TickedSession({ next: (step + 1) % sessionEntries.length })))
}

const getSessionStart = (reducedMotion: boolean) =>
  Match.value(reducedMotion).pipe(
    Match.when(true, () => ({
      step: 4,
      seen: sessionEntries.length - 1,
      paused: true,
      autoplay: false,
      agent: "claude-code" as const,
      file: undefined
    })),
    Match.orElse(() => ({
      step: 0,
      seen: 0,
      paused: false,
      autoplay: true,
      agent: "claude-code" as const,
      file: undefined
    }))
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
    folders: {},
    session: getSessionStart($.props.reducedMotion)
  }),
  update: update(AppDef),
  subscriptions: AppDef.subscriptions(({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessageSchema.ChangedRoute({ route })),
    Subscription.make("system-mode", systemModes),
    Subscription.make(
      "landing-session",
      [model.session.step, model.session.paused, model.route._tag === "Home"] as const,
      ([step, paused, home]) => sessionTicks(step, paused, home)
    )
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
