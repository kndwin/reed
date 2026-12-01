import type {
  PatchedTodosInputSchema,
  RemovedTodosInputSchema,
  TodoSchema,
  TrimmedTitleInputSchema
} from "./todo.schema.ts"

type Todos = ReadonlyArray<typeof TodoSchema.Type>

export const getTrimmedTitle = ({ title }: typeof TrimmedTitleInputSchema.Type): string =>
  title.trim().replace(/\s+/g, " ")

export const getPatchedTodos = ({ todos, id, patch }: typeof PatchedTodosInputSchema.Type): Todos =>
  todos.map((todo) => (todo.id === id && { ...todo, ...patch }) || todo)

export const getRemovedTodos = ({ todos, id }: typeof RemovedTodosInputSchema.Type): Todos =>
  todos.filter((todo) => todo.id !== id)
