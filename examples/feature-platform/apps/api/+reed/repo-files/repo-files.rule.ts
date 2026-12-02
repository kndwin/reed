import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { DbInReposLint } from "./db-in-repos.rule-lint.ts"
import { RepoFileKind } from "./repo.rule-file-kind.ts"

export const RepoFilesRule = Rule.make({
  id: "repo-files",
  description: RuleDescription.make({
    title: "Repo files",
    category: "Server · Effect",
    summary: "A `*.repo.ts` is the only place a feature reads or writes the database. Services call repos, never `Db`.",
    examples: [
      RuleExample.make({
        file: "apps/api/src/feature/todo/todo.repo.ts",
        code: `
          import { Db } from "../../platform/db/db.service.ts"
        `
      }),
      RuleExample.make({
        title: "a service querying the database",
        file: "apps/api/src/feature/todo/todo.service.ts",
        code: `
          import { Db } from "../../platform/db/db.service.ts"
        `,
        flags: DbInReposLint
      })
    ]
  }),
  fileKinds: [RepoFileKind],
  linting: [DbInReposLint]
})
