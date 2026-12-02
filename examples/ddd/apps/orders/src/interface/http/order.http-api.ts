import { Schema } from "effect"
import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from "effect/http-api"
import { OrderNotFoundError } from "../../domain/order/order.schema.ts"

export const OrdersGroup = HttpApiGroup.make("orders").add(
  HttpApiEndpoint.post("place", "/orders/:id/place", {
    params: { id: Schema.String },
    error: OrderNotFoundError.pipe(HttpApiSchema.status(404))
  })
)

export const OrderApi = HttpApi.make("orders").add(OrdersGroup)
