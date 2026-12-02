import { Context, Effect, Layer, Option } from "effect"
import { getTrimmedTitle } from "./todo.pure.ts"
import { TodoRepo } from "./todo.repo.ts"
import { TodoNotFoundError, type TodoPatchSchema, TodoRejectedError, type TodoSchema } from "./todo.schema.ts"

type Todo = typeof TodoSchema.Type

export class TodoService extends Context.Service<
  TodoService,
  {
    readonly list: Effect.Effect<ReadonlyArray<Todo>>
    readonly add: (title: string) => Effect.Effect<Todo, TodoRejectedError>
    readonly update: (id: string, patch: typeof TodoPatchSchema.Type) => Effect.Effect<Todo, TodoNotFoundError>
    readonly remove: (id: string) => Effect.Effect<void, TodoNotFoundError>
  }
>()("@example/api/TodoService") {
  static readonly layer = Layer.effect(
    TodoService,
    Effect.gen(function* () {
      const repo = yield* TodoRepo
      const find = (id: string) =>
        repo
          .find(id)
          .pipe(
            Effect.flatMap(
              Option.match({ onNone: () => Effect.fail(new TodoNotFoundError({ id })), onSome: Effect.succeed })
            )
          )
      return {
        list: repo.list,
        add: (raw) =>
          Effect.gen(function* () {
            const title = getTrimmedTitle({ title: raw })
            if (title === "") {
              return yield* new TodoRejectedError({ reason: "A todo needs a title." })
            }
            const todo = { id: crypto.randomUUID(), title, done: false }
            yield* repo.insert(todo)
            return todo
          }),
        update: (id, patch) =>
          find(id).pipe(
            Effect.tap(() => repo.update(id, patch)),
            Effect.map((todo) => ({ ...todo, ...patch }))
          ),
        remove: (id) => find(id).pipe(Effect.andThen(repo.remove(id)))
      }
    })
  ).pipe(Layer.provide(TodoRepo.layer))
}
