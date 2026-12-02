import * as RuleLint from "@kndwin/reed/RuleLint"

export const DbInReposLint = RuleLint.make({
  id: "db-in-repos",
  message: "Only a *.repo.ts talks to the database: call the feature's repo instead.",
  check: ({ filename, kind, report }) => {
    if (kind?.suffix === ".repo.ts" || filename.includes("/src/platform/")) {
      return {}
    }
    return {
      ImportDeclaration: (node) => {
        if (String(node.source?.value ?? "").includes("/platform/db/")) {
          report(node)
        }
      }
    }
  }
})
