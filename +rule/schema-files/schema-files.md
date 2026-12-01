<!-- generated from schema-files.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# Schema files

A `*.schema.ts` holds Effect Schemas, each named `…Schema`. Data types come from them: `typeof XSchema.Type`.

## File kinds

| kind | traits |
| :-- | :-- |
| `*.schema.ts` | pure, exports named …Schema |

## ✅

`packages/x/src/feature/cart/cart.schema.ts`

```ts
import { Schema } from "effect"

export const CartSchema = Schema.Struct({ id: Schema.String, total: Schema.Number })
```
