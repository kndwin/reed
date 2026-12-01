import * as RuleLint from "@kndwin/rule/RuleLint"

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
