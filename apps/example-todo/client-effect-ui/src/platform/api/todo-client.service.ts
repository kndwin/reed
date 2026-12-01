import { TodoApi } from "@reed/example-todo-server-effect/todo-http-api"
import { Context, flow, Layer } from "effect"
import { HttpClient, HttpClientRequest } from "effect/http"
import { HttpApiClient } from "effect/http-api"

export class TodoClient extends Context.Service<TodoClient, HttpApiClient.ForApi<typeof TodoApi>>()(
  "@reed/example-todo-client-effect-ui/TodoClient"
) {
  static readonly layer = (baseUrl: string) =>
    Layer.effect(
      TodoClient,
      HttpApiClient.make(TodoApi, {
        transformClient: HttpClient.mapRequest(flow(HttpClientRequest.prependUrl(baseUrl)))
      })
    )
}
