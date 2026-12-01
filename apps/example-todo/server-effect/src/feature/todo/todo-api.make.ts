import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { TodoApi } from "./todo.http-api.ts"
import { TodoStore } from "./todo-store.service.ts"

export const make = () =>
  HttpApiBuilder.group(
    TodoApi,
    "todos",
    Effect.fn(function* (handlers) {
      const store = yield* TodoStore
      return handlers.handleAll({
        list: () => store.list,
        add: ({ payload }) => store.add(payload.title),
        update: ({ params, payload }) => store.update(params.id, payload),
        remove: ({ params }) => store.remove(params.id)
      })
    })
  )
