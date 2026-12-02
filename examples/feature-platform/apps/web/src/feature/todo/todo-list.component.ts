import { Html } from "@effect/ui/html"
import { ListTodosQuery } from "./todo-list.query.ts"
import { TodoListMessageSchema, TodoListModelSchema } from "./todo-list.schema.ts"
import { update } from "./todo-list.update.ts"
import { view } from "./todo-list.view.ts"

export const TodoListDef = Html.component({
  name: "TodoList",
  model: TodoListModelSchema,
  message: TodoListMessageSchema,
  queries: { todos: { query: ListTodosQuery, args: () => ({}) } }
})

export const TodoList = TodoListDef.make({
  init: () => ({ draft: "", filter: "all", error: "" }),
  update: update(TodoListDef),
  view: view(TodoListDef)
})
