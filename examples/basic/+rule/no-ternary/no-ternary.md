<!-- generated from no-ternary.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# No ternaries

Code never uses `a ? b : c`. Every branch that produces a value goes through `Match` from `effect`.

- On a union, finish with `Match.exhaustive`; otherwise with `Match.orElse`.
- Type-level conditionals (`T extends U ? X : Y`) are types, not branches, and are allowed.
- `if` statements are fine where a branch returns early.

| instead of | write |
| :-- | :-- |
| `done ? "Done" : "Todo"` | `Match.value(done).pipe(Match.when(true, () => "Done"), Match.orElse(() => "Todo"))` |
| `x === undefined ? a : b(x)` | `Match.value(x).pipe(Match.when(undefined, () => a), Match.orElse(b))` |

## Lints

| id | runs in | message |
| :-- | :-- | :-- |
| `no-ternary/use-match` | oxlint `no-ternary` | No ternaries. Branch with Match from effect. |

## ✅

```ts
import { Match } from "effect"

export const label = (done: boolean) =>
  Match.value(done).pipe(
    Match.when(true, () => "Done"),
    Match.orElse(() => "Todo")
  )
export type Label<T> = T extends true ? "Done" : "Todo"
```

## ❌ a ternary → no-ternary/use-match

```ts
export const label = (done: boolean) => (done ? "Done" : "Todo")
```
