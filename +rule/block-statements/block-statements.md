<!-- generated from block-statements.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# Block statements

An `if` or `else` body is always a block, even for one statement.

- A one-line body still gets braces, so adding a second line never changes what the `if` guards.
- `else if` chains are fine: the `if` after `else` is its own statement.

## Lints

| id | runs in | message |
| :-- | :-- | :-- |
| `block-statements/curly` | oxlint `curly` | An if or else body is always a block, even for one statement. |

## ✅

```ts
export const run = (done: boolean) => {
  if (done) {
    return 1
  }
  return 0
}
```

## ✅ else if

```ts
export const run = (a: boolean, b: boolean) => {
  if (a) {
    return 1
  } else if (b) {
    return 2
  }
  return 0
}
```

## ❌ bare if body → block-statements/curly

```ts
export const run = (done: boolean) => {
  if (done) return 1
  return 0
}
```
