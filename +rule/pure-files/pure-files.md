<!-- generated from pure-files.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# Pure files

`*.pure.ts`, `*.pure.map.ts` and `*.pure.predicate.ts` hold plain functions: no effects, no globals, no state.

- Every pure file has a colocated test: `x.pure.ts` → `x.pure.test.ts`.
- Any file kind declared with `pure: true` (schemas, constants, …) also may not touch globals.

| file | holds | named |
| :-- | :-- | :-- |
| `*.pure.ts` | helpers | `get…`, `compose…` |
| `*.pure.map.ts` | conversions from one representation to another | `mapXToY` |
| `*.pure.predicate.ts` | checks | `is…`, `has…`, `should…` |

## File kinds

| kind | traits |
| :-- | :-- |
| `*.pure.ts` | pure, colocated test, exports named get… or compose… |
| `*.pure.map.ts` | pure, colocated test, exports named mapXToY |
| `*.pure.predicate.ts` | pure, colocated test, exports named is…, has… or should… |

## Lints

| id | runs in | message |
| :-- | :-- | :-- |
| `pure-files/no-ambient` | check | Pure files don't touch globals: take what you need as a parameter. |
| `pure-files/only-functions` | check | A pure file exports only functions: constants go in a *.constant.ts, Schemas in a *.schema.ts. |
| `pure-files/colocated-test` | tree | Add a colocated test next to this file (x.pure.ts → x.pure.test.ts). |

## ✅

`packages/x/src/feature/cart/cart.pure.ts`

```ts
export const getTotal = (prices: ReadonlyArray<number>) => prices.reduce((a, b) => a + b, 0)
```

## ❌ reads a global → pure-files/no-ambient

`packages/x/src/feature/cart/cart.pure.ts`

```ts
export const getWidth = () => window.innerWidth
```

## ❌ exports a constant → pure-files/only-functions

`packages/x/src/feature/cart/cart.pure.ts`

```ts
export const limit = 10
```

## ✅ tested

```text
packages/x/src/feature/cart/cart.pure.ts
packages/x/src/feature/cart/cart.pure.test.ts
```

## ❌ no test → pure-files/colocated-test

```text
packages/x/src/feature/cart/cart.pure.ts
```
