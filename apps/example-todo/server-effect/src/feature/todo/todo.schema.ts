import { Schema } from "effect"

export const TodoSchema = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  done: Schema.Boolean
})

export const TodoDraftSchema = Schema.Struct({ title: Schema.String })

export const TodoPatchSchema = Schema.Struct({
  title: Schema.optionalKey(Schema.String),
  done: Schema.optionalKey(Schema.Boolean)
})

export class TodoNotFoundError extends Schema.TaggedError<TodoNotFoundError>()("TodoNotFound", {
  id: Schema.String
}) {}

export class TodoRejectedError extends Schema.TaggedError<TodoRejectedError>()("TodoRejected", {
  reason: Schema.String
}) {}

export const TrimmedTitleInputSchema = Schema.Struct({ title: Schema.String })

export const PatchedTodosInputSchema = Schema.Struct({
  todos: Schema.Array(TodoSchema),
  id: Schema.String,
  patch: TodoPatchSchema
})

export const RemovedTodosInputSchema = Schema.Struct({ todos: Schema.Array(TodoSchema), id: Schema.String })
