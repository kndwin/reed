import { Match } from "effect"
import type { TodoSchema } from "@reed/example-todo-server-effect/todo-schema"
import type { RemainingLabelInputSchema, VisibleTodosInputSchema } from "./todo-list.schema.ts"

type Todos = ReadonlyArray<typeof TodoSchema.Type>

export const getVisibleTodos = ({ todos, filter }: typeof VisibleTodosInputSchema.Type): Todos =>
  Match.value(filter).pipe(
    Match.when("all", () => todos),
    Match.when("active", () => todos.filter((todo) => !todo.done)),
    Match.when("done", () => todos.filter((todo) => todo.done)),
    Match.exhaustive
  )

export const getRemainingLabel = ({ todos }: typeof RemainingLabelInputSchema.Type): string => {
  const remaining = todos.filter((todo) => !todo.done).length
  return Match.value(remaining).pipe(
    Match.when(0, () => "All done"),
    Match.when(1, () => "1 left"),
    Match.orElse((n) => `${n} left`)
  )
}
