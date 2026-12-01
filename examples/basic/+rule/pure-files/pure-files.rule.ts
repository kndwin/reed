import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"
import * as RuleLint from "@kndwin/rule/RuleLint"

export const PureFileKind = RuleFileKind.make({
  suffix: ".pure.ts",
  pure: true,
  tested: "colocated",
  exports: { functions: /^(get|compose)[A-Z]/, expected: "get… or compose…" }
})

export const PureMapFileKind = RuleFileKind.make({
  suffix: ".pure.map.ts",
  pure: true,
  tested: "colocated",
  exports: { functions: /^map[A-Z]\w*To[A-Z]\w*$/, expected: "mapXToY" }
})

export const PurePredicateFileKind = RuleFileKind.make({
  suffix: ".pure.predicate.ts",
  pure: true,
  tested: "colocated",
  exports: { functions: /^(is|has|should)[A-Z]/, expected: "is…, has… or should…" }
})

const ambient = new Set([
  "window",
  "document",
  "navigator",
  "localStorage",
  "fetch",
  "console",
  "process",
  "globalThis"
])

const isPropertyName = (node: any): boolean => {
  const p = node.parent
  return (
    (p?.type === "MemberExpression" && p.property === node && !p.computed) ||
    (p?.type === "Property" && p.key === node && !p.computed) ||
    p?.type === "TSPropertySignature" ||
    String(p?.type ?? "").startsWith("Import") ||
    String(p?.type ?? "").startsWith("Export")
  )
}

const isFunction = (node: any) => node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression"

export const NoAmbientLint = RuleLint.make({
  id: "no-ambient",
  message: "Pure files don't touch globals: take what you need as a parameter.",
  check: ({ kind, report }) => {
    if (kind?.pure !== true) {
      return {}
    }
    return {
      Identifier: (node) => {
        if (ambient.has(node.name) && !isPropertyName(node)) {
          report(node, `\`${node.name}\` is ambient state. Take it as a parameter.`)
        }
      }
    }
  }
})

export const OnlyFunctionsLint = RuleLint.make({
  id: "only-functions",
  message: "A pure file exports only functions: constants go in a *.constant.ts, Schemas in a *.schema.ts.",
  check: ({ kind, report }) => {
    if (kind?.tested !== "colocated") {
      return {}
    }
    return {
      ExportNamedDeclaration: (node) => {
        const d = node.declaration
        if (d?.type === "ClassDeclaration") {
          report(node)
        } else if (d?.type === "VariableDeclaration" && !d.declarations.every((v: any) => isFunction(v.init))) {
          report(node)
        }
      }
    }
  }
})

export const ColocatedTestLint = RuleLint.make({
  id: "colocated-test",
  message: "Add a colocated test next to this file (x.pure.ts → x.pure.test.ts).",
  tree: ({ files, kindOf }) =>
    files.filter((file) => kindOf(file)?.tested === "colocated" && !files.includes(file.replace(/\.ts$/, ".test.ts")))
})

export const PureFilesRule = Rule.make({
  id: "pure-files",
  description: RuleDescription.make({
    title: "Pure files",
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
