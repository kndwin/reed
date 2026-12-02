import { Effect, Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { placeOrder } from "../../application/place-order/place-order.use-case.ts"
import { OrderRepositoryLive } from "../../infrastructure/order/order.adapter.ts"
import { OrderApi } from "./order.http-api.ts"

const Handlers = HttpApiBuilder.group(OrderApi, "orders", (handlers) =>
  handlers.handle("place", ({ params }) => placeOrder(params.id).pipe(Effect.asVoid))
)

export const make = () =>
  HttpApiBuilder.layer(OrderApi).pipe(Layer.provide(Handlers), Layer.provide(OrderRepositoryLive))
