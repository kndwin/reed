import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import { FragmentFileKind } from "./fragment.rule-file-kind.ts"
import { RouteFileKind } from "./route.rule-file-kind.ts"
import { ThemeFileKind } from "./theme.rule-file-kind.ts"

export const WeftFilesRule = Rule.make({
  id: "weft-files",
  description: RuleDescription.make({
    title: "Weft files",
    summary:
      "The docs app is built with Weft, so it has three file kinds the rest of the repo doesn't: a theme, its routes, and view fragments shared by several views.",
    table: {
      head: ["file", "holds", "exports"],
      rows: [
        ["`*.theme.ts`", "`Theme.make(Tokens, { … })`, started by `weft theme`", "the theme, in camelCase"],
        ["`*.route.ts`", "`Route.make` and `Route.union` from `@effect/ui`", "`…Route`"],
        ["`*.fragment.ts`", "pure functions from `h` and data to nodes, used by several views", "PascalCase"]
      ]
    },
    points: [
      "The components `weft add` copies into `src/components/ui` are Weft's, so `rule.config.ts` ignores that folder.",
      "This rule sits in `apps/docs/+rule/`, so it only applies to the docs app."
    ],
    examples: [
      RuleExample.make({
        file: "apps/docs/src/platform/app/app.route.ts",
        code: `import { Route } from "@effect/ui"

export const HomeRoute = Route.make("/")`
      })
    ]
  }),
  fileKinds: [ThemeFileKind, RouteFileKind, FragmentFileKind]
})
