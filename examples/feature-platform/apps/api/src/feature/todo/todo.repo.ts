import { Context, Effect, Layer, Option } from "effect"
import { Db } from "../../platform/db/db.service.ts"
import type { TodoPatchSchema, TodoSchema } from "./todo.schema.ts"

type Todo = typeof TodoSchema.Type

export class TodoRepo extends Context.Service<
  TodoRepo,
  {
    readonly list: Effect.Effect<ReadonlyArray<Todo>>
    readonly find: (id: string) => Effect.Effect<Option.Option<Todo>>
    readonly insert: (todo: Todo) => Effect.Effect<void>
    readonly update: (id: string, patch: typeof TodoPatchSchema.Type) => Effect.Effect<void>
    readonly remove: (id: string) => Effect.Effect<void>
  }
>()("@example/api/TodoRepo") {
  static readonly layer = Layer.effect(
    TodoRepo,
    Effect.gen(function* () {
      const db = yield* Db
      return {
        list: db.all<Todo>("select id, title, done from todos order by created_at"),
        find: (id) => db.first<Todo>("select id, title, done from todos where id = ?", [id]),
        insert: (todo) =>
          db.run("insert into todos (id, title, done) values (?, ?, ?)", [todo.id, todo.title, todo.done]),
        update: (id, patch) =>
          db.run("update todos set title = coalesce(?, title), done = coalesce(?, done) where id = ?", [
            patch.title ?? null,
            patch.done ?? null,
            id
          ]),
        remove: (id) => db.run("delete from todos where id = ?", [id])
      }
    })
  )
}
