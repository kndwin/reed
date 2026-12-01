import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { PureFileKind } from "./pure.rule-file-kind.ts"
import { PureMapFileKind } from "./pure-map.rule-file-kind.ts"
import { PurePredicateFileKind } from "./pure-predicate.rule-file-kind.ts"
import { NoAmbientLint } from "./no-ambient.rule-lint.ts"
import { OnlyFunctionsLint } from "./only-functions.rule-lint.ts"
import { ColocatedTestLint } from "./colocated-test.rule-lint.ts"

export const PureFilesRule = Rule.make({
  id: "pure-files",
  description: RuleDescription.make({
    title: "Pure files",
    category: "File kinds",
    summary:
      "`*.pure.ts`, `*.pure.map.ts` and `*.pure.predicate.ts` hold plain functions: no effects, no globals, no state.",
    table: {
      head: ["file", "holds", "named"],
      rows: [
        ["`*.pure.ts`", "helpers", "`get…`, `compose…`"],
        ["`*.pure.map.ts`", "conversions from one representation to another", "`mapXToY`"],
        ["`*.pure.predicate.ts`", "checks", "`is…`, `has…`, `should…`"]
      ]
    },
    points: [
      "Every pure file has a colocated test: `x.pure.ts` → `x.pure.test.ts`.",
      "Any file kind declared with `pure: true` (schemas, constants, …) also may not touch globals."
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/cart/cart.pure.ts",
        code: `export const getTotal = (prices: ReadonlyArray<number>) => prices.reduce((a, b) => a + b, 0)`
      }),
      RuleExample.make({
        title: "reads a global",
        file: "packages/x/src/feature/cart/cart.pure.ts",
        code: `export const getWidth = () => window.innerWidth`,
        flags: NoAmbientLint
      }),
      RuleExample.make({
        title: "exports a constant",
        file: "packages/x/src/feature/cart/cart.pure.ts",
        code: `export const limit = 10`,
        flags: OnlyFunctionsLint
      }),
      RuleExample.make({
        title: "tested",
        files: ["packages/x/src/feature/cart/cart.pure.ts", "packages/x/src/feature/cart/cart.pure.test.ts"]
      }),
      RuleExample.make({
        title: "no test",
        files: ["packages/x/src/feature/cart/cart.pure.ts"],
        flags: ColocatedTestLint
      })
    ]
  }),
  fileKinds: [PureFileKind, PureMapFileKind, PurePredicateFileKind],
  linting: [NoAmbientLint, OnlyFunctionsLint, ColocatedTestLint]
})
