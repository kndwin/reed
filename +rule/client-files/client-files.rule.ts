import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const ClientFileKind = RuleFileKind.make({ suffix: ".client.ts" })

export const ClientFilesRule = Rule.make({
  id: "client-files",
  description: RuleDescription.make({
    title: "Client files",
    summary: "A `*.client.ts` is a browser entry, loaded by a page. It may touch the DOM and other globals.",
    points: ["This rule lives only in this repo: it was written by hand, not added from the registry."],
    examples: [
      RuleExample.make({
        file: "packages/rule/src/feature/dev/dev.client.ts",
        code: `document.title = "Rules"`
      })
    ]
  }),
  fileKinds: [ClientFileKind]
})
