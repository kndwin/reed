<!-- generated from test-files.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# Test files

A `*.test.ts` sits next to what it tests, and every test reads as `// Arrange`, `// Act`, `// Assert`.

## File kinds

| kind | traits |
| :-- | :-- |
| `*.test.ts` | test |

Applies to `*.test.ts`.

## Lints

| id | runs in | message |
| :-- | :-- | :-- |
| `test-files/arrange-act-assert` | check | A test is three steps: // Arrange, // Act, // Assert, in that order. |

## ✅

```ts
import { expect, it } from "vitest"
import { getTotal } from "./cart.pure.ts"

it("adds prices", () => {
  // Arrange
  const prices = [1, 2]
  // Act
  const total = getTotal(prices)
  // Assert
  expect(total).toBe(3)
})
```

## ❌ no steps → test-files/arrange-act-assert

```ts
import { expect, it } from "vitest"
import { getTotal } from "./cart.pure.ts"

it("adds prices", () => {
  expect(getTotal([1, 2])).toBe(3)
})
```
