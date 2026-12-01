import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { BuildFileKind } from "./build.rule-file-kind.ts"

export const BuildFilesRule = Rule.make({
  id: "build-files",
  description: RuleDescription.make({
    title: "Build files",
    category: "File kinds",
    summary: "A `*.build.ts` is where side effects live: the file system, child processes, the network, the CLI.",
    points: [
      "Its exported functions say what kind of effect they have: `load…`, `scan…`, `run…`, `make…`, `compile…`, `watch…`.",
      "Logic that doesn't need effects moves into a `*.pure.ts`, where it is tested without a disk."
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/config/config.build.ts",
        code: `
          import { readFileSync } from "node:fs"

          export const loadConfig = (path: string) => JSON.parse(readFileSync(path, "utf8"))
        `
      })
    ]
  }),
  fileKinds: [BuildFileKind]
})
