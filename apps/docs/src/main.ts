import "./platform/theme/rule.theme.ts"
import { Router } from "@effect/ui"
import { BrowserHost, BrowserRouter } from "@effect/ui/html"
import { Effect, Layer } from "effect"
import { App } from "./platform/app/app.component.ts"
import { AppRoute } from "./platform/app/app.route.ts"

const root = document.getElementById("root")

if (root !== null) {
  BrowserHost.mount(App, Router.props(AppRoute), root).pipe(
    Layer.provide(BrowserRouter.layer({ routes: AppRoute })),
    Layer.launch,
    Effect.runFork
  )
}
