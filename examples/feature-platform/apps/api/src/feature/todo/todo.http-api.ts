import { Schema } from "effect"
import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from "effect/http-api"
import { TodoDraftSchema, TodoNotFoundError, TodoPatchSchema, TodoRejectedError, TodoSchema } from "./todo.schema.ts"

export const TodosGroup = HttpApiGroup.make("todos").add(
  HttpApiEndpoint.get("list", "/todos", { success: Schema.Array(TodoSchema) }),
  HttpApiEndpoint.post("add", "/todos", {
    payload: TodoDraftSchema,
    success: TodoSchema,
    error: TodoRejectedError.pipe(HttpApiSchema.status(400))
  }),
  HttpApiEndpoint.patch("update", "/todos/:id", {
    params: { id: Schema.String },
    payload: TodoPatchSchema,
    success: TodoSchema,
    error: TodoNotFoundError.pipe(HttpApiSchema.status(404))
  }),
  HttpApiEndpoint.delete("remove", "/todos/:id", {
    params: { id: Schema.String },
    error: TodoNotFoundError.pipe(HttpApiSchema.status(404))
  })
)

export const TodoApi = HttpApi.make("todo").add(TodosGroup)
