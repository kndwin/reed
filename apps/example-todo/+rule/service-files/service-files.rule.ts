import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const ServiceFileKind = RuleFileKind.make({
  suffix: ".service.ts",
  exports: { all: /^[A-Z]\w*$/, expected: "a PascalCase service" }
})

export const ServiceFilesRule = Rule.make({
  id: "service-files",
  description: RuleDescription.make({
    title: "Service files",
    summary:
      "A `*.service.ts` declares one `Context.Service` and the Layers that implement it, as static members of the class.",
    examples: [
      RuleExample.make({
        file: "apps/example-todo/server-effect/src/feature/todo/todo-store.service.ts",
        code: `import { Context } from "effect"

export class TodoStore extends Context.Service<TodoStore, { readonly size: number }>()("TodoStore") {}`
      })
    ]
  }),
  fileKinds: [ServiceFileKind]
})
