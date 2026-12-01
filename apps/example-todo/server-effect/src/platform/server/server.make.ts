import { Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import * as TodoApiHandlers from "../../feature/todo/todo-api.make.ts"
import { TodoApi } from "../../feature/todo/todo.http-api.ts"
import { TodoStore } from "../../feature/todo/todo-store.service.ts"

export const make = () =>
  HttpApiBuilder.layer(TodoApi).pipe(
    Layer.provide(TodoApiHandlers.make()),
    Layer.provide(
      TodoStore.layer([
        { id: "seed-1", title: "Write a rule", done: true },
        { id: "seed-2", title: "Break it on purpose", done: false },
        { id: "seed-3", title: "Watch the explorer catch it", done: false }
      ])
    )
  )
