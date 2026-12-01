import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"

export const HttpApiFileKind = RuleFileKind.make({
  suffix: ".http-api.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*(Group|Api)$/, expected: "…Group or …Api" }
})

export const HttpApiFilesRule = Rule.make({
  id: "http-api-files",
  description: RuleDescription.make({
    title: "HttpApi files",
    summary:
      "A `*.http-api.ts` declares an API contract with `HttpApiGroup` and `HttpApi`. The server implements it and the client derives its client from it.",
    points: ["The server package exports it, so the client imports the contract, never the server's handlers."],
    examples: [
      RuleExample.make({
        file: "apps/example-todo/server-effect/src/feature/todo/todo.http-api.ts",
        code: `import { HttpApi, HttpApiGroup } from "effect/http-api"

export const TodosGroup = HttpApiGroup.make("todos")
export const TodoApi = HttpApi.make("todo").add(TodosGroup)`
      })
    ]
  }),
  fileKinds: [HttpApiFileKind]
})
