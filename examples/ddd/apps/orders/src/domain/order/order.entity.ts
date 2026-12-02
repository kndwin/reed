import { Schema } from "effect"
import { OrderStatusSchema } from "./order.schema.ts"
import { Money } from "./order.value.ts"

export class Order extends Schema.Class<Order>("Order")({
  id: Schema.String,
  status: OrderStatusSchema,
  total: Money
}) {}
