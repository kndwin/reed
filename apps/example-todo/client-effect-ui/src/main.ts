import { BrowserHost } from "@effect/ui/html"
import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import { TodoClient } from "./platform/api/todo-client.service.ts"
import { AddTodoCommand, RemoveTodoCommand, ToggleTodoCommand } from "./feature/todo/todo-list.command.ts"
import { TodoList } from "./feature/todo/todo-list.component.ts"
import { ListTodosQuery } from "./feature/todo/todo-list.query.ts"

const Client = TodoClient.layer(`${location.origin}/api`).pipe(Layer.provide(FetchHttpClient.layer))

const App = Layer.mergeAll(
  ListTodosQuery.layer,
  AddTodoCommand.layer,
  ToggleTodoCommand.layer,
  RemoveTodoCommand.layer
).pipe(Layer.provide(Client))

const root = document.getElementById("root")

if (root !== null) {
  BrowserHost.mount(TodoList, {}, root).pipe(Layer.provide(App), Layer.launch, Effect.runFork)
}
