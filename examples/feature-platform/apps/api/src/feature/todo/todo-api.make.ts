import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { TodoApi } from "./todo.http-api.ts"
import { TodoService } from "./todo.service.ts"

export const make = () =>
  HttpApiBuilder.group(
    TodoApi,
    "todos",
    Effect.fn(function* (handlers) {
      const todos = yield* TodoService
      return handlers.handleAll({
        list: () => todos.list,
        add: ({ payload }) => todos.add(payload.title),
        update: ({ params, payload }) => todos.update(params.id, payload),
        remove: ({ params }) => todos.remove(params.id)
      })
    })
  )
