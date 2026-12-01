import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleLint from "@kndwin/rule/RuleLint"

const isFunctionLike = (init: any): boolean =>
  init?.type === "ArrowFunctionExpression" ||
  init?.type === "FunctionExpression" ||
  (init?.type === "CallExpression" && isFunctionLike(init.callee))

const getExported = (node: any): ReadonlyArray<{ readonly name: string; readonly isFunction: boolean }> => {
  const d = node.declaration
  if (d?.type === "VariableDeclaration") {
    return d.declarations.map((v: any) => ({ name: v.id?.name ?? "", isFunction: isFunctionLike(v.init) }))
  }
  if (d?.type === "FunctionDeclaration") {
    return [{ name: d.id?.name ?? "", isFunction: true }]
  }
  if (d?.type === "ClassDeclaration") {
    return [{ name: d.id?.name ?? "", isFunction: false }]
  }
  return []
}

export const PrefixLint = RuleLint.make({
  id: "prefix",
  message: "Exports are named for their file kind.",
  check: ({ kind, report }) => {
    const exports = kind?.exports
    if (exports === undefined) {
      return {}
    }
    return {
      ExportNamedDeclaration: (node) => {
        for (const { name, isFunction } of getExported(node)) {
          const pattern = (isFunction && (exports.functions ?? exports.all)) || exports.all
          if (pattern !== undefined && !pattern.test(name)) {
            report(node, `\`${name}\` in a *${kind?.suffix ?? ""} is named ${exports.expected}.`)
          }
        }
      }
    }
  }
})

export const FunctionNamesRule = Rule.make({
  id: "function-names",
  description: RuleDescription.make({
    title: "Function names",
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
