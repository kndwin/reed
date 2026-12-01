<!-- generated from function-names.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# Function names

An export's name follows its file kind, so a name tells you where it lives and what it does.

- Each file kind declares its naming with `RuleFileKind.make({ exports: { functions, all, expected } })`.
- `functions` applies to exported functions, `all` to every export. Types are never checked.
- This rule holds no list of suffixes: add a file kind anywhere and its names are checked.

## Lints

| id | runs in | message |
| :-- | :-- | :-- |
| `function-names/prefix` | check | Exports are named for their file kind. |

## ✅

`packages/x/src/feature/cart/cart.pure.ts`

```ts
export const getTotal = (xs: ReadonlyArray<number>) => xs.length
```

## ❌ a helper named like a mapper → function-names/prefix

`packages/x/src/feature/cart/cart.pure.ts`

```ts
export const total = (xs: ReadonlyArray<number>) => xs.length
```
