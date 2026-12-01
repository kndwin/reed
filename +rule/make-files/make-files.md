<!-- generated from make-files.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# Make files

A `*.make.ts` constructs one thing: it exports `make`, and its types, so callers write `Thing.make(…)`.

- Import it as a namespace: `import * as Thing from "./thing.make.ts"`.
- Helpers that build parts of it are named `make…`.

## File kinds

| kind | traits |
| :-- | :-- |
| `*.make.ts` | pure, exports named make, make… or Service |

Applies to `*.make.ts`.

## Lints

| id | runs in | message |
| :-- | :-- | :-- |
| `make-files/exports-make` | pattern | A *.make.ts exports a `make`. |

## ✅

```ts
export interface Thing {
  readonly name: string
}

export const make = (name: string): Thing => ({ name })
```

## ❌ no make → make-files/exports-make

```ts
export const create = (name: string) => ({ name })
```
