import * as RuleLint from "@kndwin/reed/RuleLint"

const partFiles = /\.(update|view|query)\.ts$/

const isTypeOnly = (node: any): boolean =>
  node.importKind === "type" ||
  ((node.specifiers ?? []).length > 0 && node.specifiers.every((s: any) => s.importKind === "type"))

export const TypeOnlyDefinitionLint = RuleLint.make({
  id: "type-only-definition",
  message: "A component part imports its component with `import type` and takes the definition as a parameter.",
  check: ({ filename, report }) => {
    if (!partFiles.test(filename)) {
      return {}
    }
    return {
      ImportDeclaration: (node) => {
        if (String(node.source?.value ?? "").endsWith(".component.ts") && !isTypeOnly(node)) {
          report(node, "A value import of the component is a cycle: use `import type` and `(def: typeof XDef) => …`.")
        }
      }
    }
  }
})
