import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { HttpApiFileKind } from "./http-api.rule-file-kind.ts"

export const HttpApiFilesRule = Rule.make({
  id: "http-api-files",
  description: RuleDescription.make({
    title: "HttpApi files",
    category: "Server · Effect",
    summary:
      "A `*.http-api.ts` declares an API contract with `HttpApiGroup` and `HttpApi`. The server implements it and the client derives its client from it.",
    points: ["The server package exports it, so the client imports the contract, never the server's handlers."],
    examples: [
      RuleExample.make({
        file: "apps/example-todo/server-effect/src/feature/todo/todo.http-api.ts",
        code: `
          import { HttpApi, HttpApiGroup } from "effect/http-api"

          export const TodosGroup = HttpApiGroup.make("todos")
          export const TodoApi = HttpApi.make("todo").add(TodosGroup)
        `
      })
    ]
  }),
  fileKinds: [HttpApiFileKind]
})
