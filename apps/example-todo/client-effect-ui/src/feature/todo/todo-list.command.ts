import { Command } from "@effect/ui"
import { Effect, Schema } from "effect"
import { TodoClient } from "../../platform/api/todo-client.service.ts"
import { TodosTag } from "./todo-list.query.ts"
import { TodoListMessageSchema } from "./todo-list.schema.ts"

const settled = Effect.match({
  onSuccess: () => TodoListMessageSchema.SucceededChangeTodos(),
  onFailure: (error: { readonly _tag: string }) => TodoListMessageSchema.FailedChangeTodos({ reason: error._tag })
})

export class AddTodoCommand extends Command.Service<AddTodoCommand>()("todos/AddTodo", {
  args: { title: Schema.String },
  success: TodoListMessageSchema,
  invalidates: () => [TodosTag]
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* TodoClient
      return ({ title }) => client.todos.add({ payload: { title } }).pipe(settled)
    })
  )
}

export class ToggleTodoCommand extends Command.Service<ToggleTodoCommand>()("todos/ToggleTodo", {
  args: { id: Schema.String, done: Schema.Boolean },
  success: TodoListMessageSchema,
  invalidates: () => [TodosTag]
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* TodoClient
      return ({ id, done }) => client.todos.update({ params: { id }, payload: { done } }).pipe(settled)
    })
  )
}

export class RemoveTodoCommand extends Command.Service<RemoveTodoCommand>()("todos/RemoveTodo", {
  args: { id: Schema.String },
  success: TodoListMessageSchema,
  invalidates: () => [TodosTag]
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* TodoClient
      return ({ id }) => client.todos.remove({ params: { id } }).pipe(settled)
    })
  )
}
