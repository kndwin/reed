import { Context, Effect, Layer, Option } from "effect"
import { Db } from "../../platform/db/db.service.ts"

export class UserRepo extends Context.Service<
  UserRepo,
  { readonly findName: (id: string) => Effect.Effect<Option.Option<string>> }
>()("@example/api/UserRepo") {
  static readonly layer = Layer.effect(
    UserRepo,
    Effect.gen(function* () {
      const db = yield* Db
      return {
        findName: (id) =>
          db
            .first<{ readonly name: string }>("select name from users where id = ?", [id])
            .pipe(Effect.map(Option.map((user) => user.name)))
      }
    })
  )
}
