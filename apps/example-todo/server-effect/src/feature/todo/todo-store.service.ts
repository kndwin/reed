import { Context, Effect, Layer, Option, Ref } from "effect"
import { getPatchedTodos, getRemovedTodos, getTrimmedTitle } from "./todo.pure.ts"
import { TodoNotFoundError, type TodoPatchSchema, TodoRejectedError, type TodoSchema } from "./todo.schema.ts"

type Todo = typeof TodoSchema.Type

export class TodoStore extends Context.Service<
  TodoStore,
  {
    readonly list: Effect.Effect<ReadonlyArray<Todo>>
    readonly add: (title: string) => Effect.Effect<Todo, TodoRejectedError>
    readonly update: (id: string, patch: typeof TodoPatchSchema.Type) => Effect.Effect<Todo, TodoNotFoundError>
    readonly remove: (id: string) => Effect.Effect<void, TodoNotFoundError>
  }
>()("@reed/example-todo-server-effect/TodoStore") {
  static readonly layer = (seed: ReadonlyArray<Todo>) =>
    Layer.effect(
      TodoStore,
      Effect.gen(function* () {
        const todos = yield* Ref.make(seed)
        const find = (id: string) =>
          Ref.get(todos).pipe(
            Effect.map((all) => Option.fromNullishOr(all.find((todo) => todo.id === id))),
            Effect.flatMap(
              Option.match({ onNone: () => Effect.fail(new TodoNotFoundError({ id })), onSome: Effect.succeed })
            )
          )
        return {
          list: Ref.get(todos),
          add: (raw) =>
            Effect.gen(function* () {
              const title = getTrimmedTitle({ title: raw })
              if (title === "") {
                return yield* new TodoRejectedError({ reason: "A todo needs a title." })
              }
              const todo = { id: crypto.randomUUID(), title, done: false }
              yield* Ref.update(todos, (all) => [...all, todo])
              return todo
            }),
          update: (id, patch) =>
            find(id).pipe(
              Effect.tap(() => Ref.update(todos, (all) => getPatchedTodos({ todos: all, id, patch }))),
              Effect.map((todo) => ({ ...todo, ...patch }))
            ),
          remove: (id) => find(id).pipe(Effect.andThen(Ref.update(todos, (all) => getRemovedTodos({ todos: all, id }))))
        }
      })
    )
}
