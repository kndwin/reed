# @kndwin/reed

Conventions as code: a convention is one `*.rule.ts` in a `+reed/` folder that describes itself, declares the file kinds it introduces, and lists the lints that enforce it. The same object drives oxlint, ast-grep, Vitest and a dev-server explorer.

```ts
import * as Rule from "@kndwin/reed/Rule"
import * as RuleLint from "@kndwin/reed/RuleLint"
import * as ReedConfig from "@kndwin/reed/ReedConfig"
```

```bash
pnpm reed add pure-files no-ternary   # copy rules from the registry into +reed/
pnpm reed check                       # run every rule over the workspace
pnpm reed test                        # run every rule's examples
```

Reed isn't on npm yet. Each release is published to [pkg.pr.new](https://pkg.pr.new), addressed by its commit: `https://pkg.pr.new/kndwin/reed/@kndwin/reed@<commit>`. Each [GitHub release](https://github.com/kndwin/reed/releases) has the command for that version.

[Docs](https://reed.kndwin.dev) · [Source](https://github.com/kndwin/reed/tree/main/packages/reed) · MIT
