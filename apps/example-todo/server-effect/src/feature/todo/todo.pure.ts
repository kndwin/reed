import type { TodoPatchSchema, TodoSchema } from "./todo.schema.ts"

type Todos = ReadonlyArray<typeof TodoSchema.Type>

export const getTrimmedTitle = ({ title }: { readonly title: string }): string => title.trim().replace(/\s+/g, " ")

export const getPatchedTodos = ({
  todos,
  id,
  patch
}: {
  readonly todos: Todos
  readonly id: string
  readonly patch: typeof TodoPatchSchema.Type
}): Todos => todos.map((todo) => (todo.id === id && { ...todo, ...patch }) || todo)

export const getRemovedTodos = ({ todos, id }: { readonly todos: Todos; readonly id: string }): Todos =>
  todos.filter((todo) => todo.id !== id)
