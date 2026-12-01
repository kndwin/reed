<!-- generated from build-files.rule.ts by `rule docs`: edit the .rule.ts, not this file -->

# Build files

A `*.build.ts` is where side effects live: the file system, child processes, the network, the CLI.

- Its exported functions say what kind of effect they have: `load…`, `scan…`, `run…`, `make…`, `compile…`, `watch…`.
- Logic that doesn't need effects moves into a `*.pure.ts`, where it is tested without a disk.

## File kinds

| kind | traits |
| :-- | :-- |
| `*.build.ts` | exports named make…, load…, run…, compile…, watch… or scan… |

## ✅

`packages/x/src/feature/config/config.build.ts`

```ts
import { readFileSync } from "node:fs"

export const loadConfig = (path: string) => JSON.parse(readFileSync(path, "utf8"))
```
