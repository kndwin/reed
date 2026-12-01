import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { PrefixLint } from "./prefix.rule-lint.ts"

export const FunctionNamesRule = Rule.make({
  id: "function-names",
  description: RuleDescription.make({
    title: "Function names",
    category: "Code style",
    summary: "An export's name follows its file kind, so a name tells you where it lives and what it does.",
    points: [
      "Each file kind declares its naming with `RuleFileKind.make({ exports: { functions, all, expected } })`.",
      "`functions` applies to exported functions, `all` to every export. Types are never checked.",
      "This rule holds no list of suffixes: add a file kind anywhere and its names are checked."
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/cart/cart.pure.ts",
        code: `export const getTotal = (xs: ReadonlyArray<number>) => xs.length`
      }),
      RuleExample.make({
        title: "a helper named like a mapper",
        file: "packages/x/src/feature/cart/cart.pure.ts",
        code: `export const total = (xs: ReadonlyArray<number>) => xs.length`,
        flags: PrefixLint
      })
    ]
  }),
  linting: [PrefixLint]
})
