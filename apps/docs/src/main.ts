import "./platform/theme/reed.theme.ts"
import { Router } from "effect/ui"
import { BrowserHost, BrowserRouter } from "effect/ui/html"
import { Effect, Layer, Match } from "effect"
import { App } from "./platform/app/app.component.ts"
import { AppRoute } from "./platform/app/app.route.ts"

const initialSystem = Match.value(globalThis.matchMedia("(prefers-color-scheme: dark)").matches).pipe(
  Match.when(true, () => "dark" as const),
  Match.orElse(() => "light" as const)
)

const reducedMotion = globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches

const root = document.getElementById("root")

if (root !== null) {
  BrowserHost.mount(
    App,
    Effect.map(Router.props(AppRoute), (props) => ({ ...props, initialSystem, reducedMotion })),
    root
  ).pipe(Layer.provide(BrowserRouter.layer({ routes: AppRoute })), Layer.launch, Effect.runFork)
}
