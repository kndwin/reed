import { UiSchema } from "@effect/ui"
import { Schema } from "effect"
import { TodoSchema } from "@reed/example-todo-server-effect/todo-schema"

export const TodoFilterSchema = Schema.Literals(["all", "active", "done"])

export const TodoListModelSchema = Schema.Struct({
  draft: Schema.String,
  filter: TodoFilterSchema,
  error: Schema.String
})

export const TodoListMessageSchema = UiSchema.TaggedEnum({
  UpdatedDraft: { value: Schema.String },
  SubmittedDraft: {},
  ToggledTodo: { id: Schema.String, done: Schema.Boolean },
  ClickedRemove: { id: Schema.String },
  ClickedFilter: { filter: TodoFilterSchema },
  SucceededChangeTodos: {},
  FailedChangeTodos: { reason: Schema.String }
})

export const VisibleTodosInputSchema = Schema.Struct({ todos: Schema.Array(TodoSchema), filter: TodoFilterSchema })

export const RemainingLabelInputSchema = Schema.Struct({ todos: Schema.Array(TodoSchema) })
