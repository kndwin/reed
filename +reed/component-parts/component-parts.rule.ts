import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ComponentFileKind } from "./component.rule-file-kind.ts"
import { UpdateFileKind } from "./update.rule-file-kind.ts"
import { ViewFileKind } from "./view.rule-file-kind.ts"
import { CommandFileKind } from "./command.rule-file-kind.ts"
import { QueryFileKind } from "./query.rule-file-kind.ts"
import { TypeOnlyDefinitionLint } from "./type-only-definition.rule-lint.ts"
import { CommandsInCommandFilesLint } from "./commands-in-command-files.rule-lint.ts"

export const ComponentPartsRule = Rule.make({
  id: "component-parts",
  description: RuleDescription.make({
    title: "Component parts",
    category: "Client · effect-ui",
    summary:
      "An effect-ui component is split into one file per part, all named after it: `x.component.ts` wires `x.schema.ts`, `x.update.ts`, `x.view.ts`, `x.command.ts` and `x.query.ts` together.",
    table: {
      head: ["file", "holds", "exports"],
      rows: [
        ["`*.component.ts`", "`Html.component({ … })` and `Def.make({ … })`", "`XDef`, `X`"],
        ["`*.update.ts`", "the pure update, built from the definition", "`update`"],
        ["`*.view.ts`", "the pure view, built from the definition", "`view`"],
        ["`*.command.ts`", "`Command.Service` classes: the component's effects", "`…Command`"],
        ["`*.query.ts`", "`Query.Service` classes and their invalidation tags", "`…Query`, `…Tag`"]
      ]
    },
    points: [
      "`update` and `view` take the definition as a parameter, `(def: typeof XDef) => def.update({ … })`, and import it with `import type`, so the component file can import them without a cycle.",
      "`update` and `view` are pure: no globals. Effects happen only in Commands and Queries."
    ],
    examples: [
      RuleExample.make({
        file: "apps/web/client/src/feature/todo/todo-list.update.ts",
        code: `
          import type { TodoListDef } from "./todo-list.component.ts"

          export const update = (def: typeof TodoListDef) => def.update({})
        `
      }),
      RuleExample.make({
        title: "a value import of the component",
        file: "apps/web/client/src/feature/todo/todo-list.view.ts",
        code: `
          import { TodoListDef } from "./todo-list.component.ts"

          export const view = (def: typeof TodoListDef) => def.view((h) => h.p("hi"))
        `,
        flags: TypeOnlyDefinitionLint
      }),
      RuleExample.make({
        title: "a command outside a command file",
        file: "apps/web/client/src/feature/todo/todo-list.update.ts",
        code: `
          import { Command } from "@effect/ui"

          export class SaveCommand extends Command.Service<SaveCommand>()("todos/Save", {}) {}
        `,
        flags: CommandsInCommandFilesLint
      })
    ]
  }),
  fileKinds: [ComponentFileKind, UpdateFileKind, ViewFileKind, CommandFileKind, QueryFileKind],
  linting: [TypeOnlyDefinitionLint, CommandsInCommandFilesLint]
})
