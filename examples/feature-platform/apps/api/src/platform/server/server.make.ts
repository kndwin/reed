import { Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import * as TodoApiHandlers from "../../feature/todo/todo-api.make.ts"
import { TodoApi } from "../../feature/todo/todo.http-api.ts"
import { TodoService } from "../../feature/todo/todo.service.ts"
import { Db } from "../db/db.service.ts"

export const make = () =>
  HttpApiBuilder.layer(TodoApi).pipe(
    Layer.provide(TodoApiHandlers.make()),
    Layer.provide(TodoService.layer),
    Layer.provide(Db.memory)
  )
