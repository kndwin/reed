import { Schema } from "effect"

export const OrderStatusSchema = Schema.Literals(["draft", "placed"])

export const PlaceableInputSchema = Schema.Struct({ status: OrderStatusSchema, cents: Schema.Int })

export class OrderNotFoundError extends Schema.TaggedError<OrderNotFoundError>()("OrderNotFound", {
  id: Schema.String
}) {}
