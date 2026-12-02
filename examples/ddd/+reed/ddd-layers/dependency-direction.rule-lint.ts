import * as RuleLint from "@kndwin/reed/RuleLint"

const layers = ["domain", "application", "infrastructure", "interface"]

const getLayer = (path: string): number => layers.findIndex((layer) => path.includes(`/src/${layer}/`))

export const DependencyDirectionLint = RuleLint.make({
  id: "dependency-direction",
  message: "Dependencies point inward: domain ← application ← infrastructure and interface.",
  check: ({ filename, report }) => {
    const own = getLayer(filename)
    if (own === -1) {
      return {}
    }
    return {
      ImportDeclaration: (node) => {
        const source = String(node.source?.value ?? "")
        const target = layers.findIndex((layer) => source.includes(`/${layer}/`))
        if (target > own && own < 2) {
          report(node, `The ${layers[own]} layer imports from ${layers[target]}.`)
        }
      }
    }
  }
})
