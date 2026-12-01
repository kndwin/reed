<!-- generated from no-comments.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# No comments

Source has no comments. A name says what code does; a rule says why the codebase is shaped this way.

- Rename until the comment is redundant, or extract a well-named function.
- A convention that needs explaining becomes a rule in `+rule/`, where it is documented and enforced.
- Allowed: `// @ts-expect-error`, and `// Arrange`, `// Act`, `// Assert` in tests.

## Lints

| id | runs in | message |
| :-- | :-- | :-- |
| `no-comments/any-comment` | pattern | No comments. Name things clearly, or write it in a rule. |

## ✅

```ts
export const getTotal = (prices: ReadonlyArray<number>) => prices.reduce((a, b) => a + b, 0)
```

## ❌ explains the code → no-comments/any-comment

```ts
// sum the prices
export const getTotal = (prices: ReadonlyArray<number>) => prices.reduce((a, b) => a + b, 0)
```
