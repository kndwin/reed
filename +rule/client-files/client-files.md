<!-- generated from client-files.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# Client files

A `*.client.ts` is a browser entry, loaded by a page. It may touch the DOM and other globals.

- This rule lives only in this repo: it was written by hand, not added from the registry.

## File kinds

| kind | traits |
| :-- | :-- |
| `*.client.ts` |  |

## ✅

`packages/rule/src/feature/dev/dev.client.ts`

```ts
document.title = "Rules"
```
