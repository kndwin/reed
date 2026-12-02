import { createServer } from "node:http"
import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { Layer } from "effect"
import { HttpRouter } from "effect/http"
import * as Http from "./interface/http/http.make.ts"

const Main = HttpRouter.serve(Http.make()).pipe(Layer.provide(NodeHttpServer.layer(createServer, { port: 3000 })))

Layer.launch(Main).pipe(NodeRuntime.runMain)
