import { Query } from "@effect/ui"
import { TodoSchema } from "@rule/example-todo-server-effect/todo-schema"
import { Effect, Schema } from "effect"
import { TodoClient } from "../../platform/api/todo-client.service.ts"

export const TodosTag = Query.Tag("todos")

export class ListTodosQuery extends Query.Service<ListTodosQuery>()("todos/ListTodos", {
  success: Schema.Array(TodoSchema),
  staleTime: "30 seconds",
  tags: [TodosTag]
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* TodoClient
      return () => client.todos.list().pipe(Effect.orDie)
    })
  )
}
