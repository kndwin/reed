<!-- generated from shape-files.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# Shape files

A `*.shape.ts` declares a shape contract shared by client and server: a name, its params, its row and a key.

- This rule lives in `apps/web/+rule/`, so `.shape.ts` is only a known file kind inside `apps/web/`.
- It declares naming through its file kind; the shared `function-names` rule does the checking.

## File kinds

| kind | traits |
| :-- | :-- |
| `*.shape.ts` | pure, exports named …Shape |

## ✅

`apps/web/src/feature/issue/issue.shape.ts`

```ts
export const IssueShape = { name: "issues", key: "id" }
```
