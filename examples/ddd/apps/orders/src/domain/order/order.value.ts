import { Schema } from "effect"

export class Money extends Schema.Class<Money>("Money")({ cents: Schema.Int, currency: Schema.String }) {}
