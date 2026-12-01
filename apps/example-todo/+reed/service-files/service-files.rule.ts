import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ServiceFileKind } from "./service.rule-file-kind.ts"

export const ServiceFilesRule = Rule.make({
  id: "service-files",
  description: RuleDescription.make({
    title: "Service files",
    category: "Server · Effect",
    summary:
      "A `*.service.ts` declares one `Context.Service` and the Layers that implement it, as static members of the class.",
    examples: [
      RuleExample.make({
        file: "apps/example-todo/server-effect/src/feature/todo/todo-store.service.ts",
        code: `
          import { Context } from "effect"

          export class TodoStore extends Context.Service<TodoStore, { readonly size: number }>()("TodoStore") {}
        `
      })
    ]
  }),
  fileKinds: [ServiceFileKind]
})
