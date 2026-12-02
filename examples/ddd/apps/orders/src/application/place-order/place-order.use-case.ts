import { Effect } from "effect"
import { Order } from "../../domain/order/order.entity.ts"
import { OrderPlacedEvent } from "../../domain/order/order.event.ts"
import { OrderRepository } from "../../domain/order/order.repository.ts"

export const placeOrder = Effect.fn("placeOrder")(function* (id: string) {
  const orders = yield* OrderRepository
  const order = yield* orders.find(id)
  yield* orders.save(new Order({ ...order, status: "placed" }))
  return new OrderPlacedEvent({ orderId: id })
})
