import { Schema } from "effect"

export class OrderPlacedEvent extends Schema.TaggedClass<OrderPlacedEvent>()("OrderPlaced", {
  orderId: Schema.String
}) {}
