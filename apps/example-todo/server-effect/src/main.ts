import { createServer } from "node:http"
import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { Config, Effect, Layer } from "effect"
import { HttpRouter } from "effect/http"
import * as Server from "./platform/server/server.make.ts"

const Main = Layer.unwrap(
  Effect.gen(function* () {
    const port = yield* Config.Port("PORT").pipe(Config.withDefault(3000))
    return HttpRouter.serve(Server.make()).pipe(Layer.provide(NodeHttpServer.layer(createServer, { port })))
  })
)

Layer.launch(Main).pipe(NodeRuntime.runMain)
