<!-- generated from no-record-casts.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# No record casts

`value as Record<string, unknown>` hides an unchecked shape. Check the field, or decode the whole value.

## Lints

| id | runs in | message |
| :-- | :-- | :-- |
| `no-record-casts/record` | pattern | Don't cast to a record of unknowns. Read a field with Predicate.hasProperty, or decode with a Schema. |

## ✅

```ts
import { Predicate } from "effect"

export const getId = (value: unknown) => (Predicate.hasProperty(value, "id") && value.id) || undefined
```

## ❌ a record cast → no-record-casts/record

```ts
export const getId = (value: unknown) => (value as Record<string, unknown>)["id"]
```
