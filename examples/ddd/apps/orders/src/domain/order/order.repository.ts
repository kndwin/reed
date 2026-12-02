import { Context, type Effect } from "effect"
import type { Order } from "./order.entity.ts"
import type { OrderNotFoundError } from "./order.schema.ts"

export class OrderRepository extends Context.Service<
  OrderRepository,
  {
    readonly find: (id: string) => Effect.Effect<Order, OrderNotFoundError>
    readonly save: (order: Order) => Effect.Effect<void>
  }
>()("OrderRepository") {}
