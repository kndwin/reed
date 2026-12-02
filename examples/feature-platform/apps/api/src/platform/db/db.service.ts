import { Context, Effect, Layer, Option } from "effect"

type Params = ReadonlyArray<string | number | boolean | null>

export class Db extends Context.Service<
  Db,
  {
    readonly all: <A>(sql: string, params?: Params) => Effect.Effect<ReadonlyArray<A>>
    readonly first: <A>(sql: string, params?: Params) => Effect.Effect<Option.Option<A>>
    readonly run: (sql: string, params?: Params) => Effect.Effect<void>
  }
>()("@example/api/Db") {
  static readonly memory = Layer.succeed(Db, {
    all: () => Effect.succeed([]),
    first: () => Effect.succeed(Option.none()),
    run: () => Effect.void
  })
}
