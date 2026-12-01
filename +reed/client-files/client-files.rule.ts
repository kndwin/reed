import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ClientFileKind } from "./client.rule-file-kind.ts"

export const ClientFilesRule = Rule.make({
  id: "client-files",
  description: RuleDescription.make({
    title: "Client files",
    category: "Client · effect-ui",
    summary: "A `*.client.ts` is a browser entry, loaded by a page. It may touch the DOM and other globals.",
    points: ["This rule lives only in this repo: it was written by hand, not added from the registry."],
    examples: [
      RuleExample.make({
        file: "packages/reed/src/feature/dev/dev.client.ts",
        code: `document.title = "Rules"`
      })
    ]
  }),
  fileKinds: [ClientFileKind]
})
