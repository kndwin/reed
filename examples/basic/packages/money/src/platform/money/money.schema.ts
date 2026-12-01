import { Schema } from "effect"

export const MoneySchema = Schema.Struct({ amount: Schema.Number, currency: Schema.String })
