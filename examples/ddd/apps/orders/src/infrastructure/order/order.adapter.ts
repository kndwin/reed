import { Effect, Layer, Option, Ref } from "effect"
import { OrderRepository } from "../../domain/order/order.repository.ts"
import type { Order } from "../../domain/order/order.entity.ts"
import { OrderNotFoundError } from "../../domain/order/order.schema.ts"

export const OrderRepositoryLive = Layer.effect(
  OrderRepository,
  Effect.gen(function* () {
    const orders = yield* Ref.make(new Map<string, Order>())
    return {
      find: (id) =>
        Ref.get(orders).pipe(
          Effect.map((all) => Option.fromNullishOr(all.get(id))),
          Effect.flatMap(
            Option.match({ onNone: () => Effect.fail(new OrderNotFoundError({ id })), onSome: Effect.succeed })
          )
        ),
      save: (order) => Ref.update(orders, (all) => new Map(all).set(order.id, order))
    }
  })
)
