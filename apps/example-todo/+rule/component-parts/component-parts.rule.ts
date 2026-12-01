import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"
import * as RuleLint from "@kndwin/rule/RuleLint"

export const ComponentFileKind = RuleFileKind.make({
  suffix: ".component.ts",
  exports: { all: /^[A-Z]\w*$/, expected: "a PascalCase component or definition" }
})
export const UpdateFileKind = RuleFileKind.make({
  suffix: ".update.ts",
  pure: true,
  exports: { all: /^update$/, expected: "update" }
})
export const ViewFileKind = RuleFileKind.make({
  suffix: ".view.ts",
  pure: true,
  exports: { all: /^view$/, expected: "view" }
})
export const CommandFileKind = RuleFileKind.make({
  suffix: ".command.ts",
  exports: { all: /^[A-Z]\w*Command$/, expected: "…Command" }
})
export const QueryFileKind = RuleFileKind.make({
  suffix: ".query.ts",
  exports: { all: /^[A-Z]\w*(Query|Tag)$/, expected: "…Query, or …Tag for an invalidation tag" }
})

const partFiles = /\.(update|view|query)\.ts$/

const isTypeOnly = (node: any): boolean =>
  node.importKind === "type" ||
  ((node.specifiers ?? []).length > 0 && node.specifiers.every((s: any) => s.importKind === "type"))

const isCommandService = (callee: any): boolean =>
  callee?.type === "MemberExpression" && callee.object?.name === "Command" && callee.property?.name === "Service"

export const TypeOnlyDefinitionLint = RuleLint.make({
  id: "type-only-definition",
  message: "A component part imports its component with `import type` and takes the definition as a parameter.",
  check: ({ filename, report }) => {
    if (!partFiles.test(filename)) {
      return {}
    }
    return {
      ImportDeclaration: (node) => {
        if (String(node.source?.value ?? "").endsWith(".component.ts") && !isTypeOnly(node)) {
          report(node, "A value import of the component is a cycle: use `import type` and `(def: typeof XDef) => …`.")
        }
      }
    }
  }
})

export const CommandsInCommandFilesLint = RuleLint.make({
  id: "commands-in-command-files",
  message: "Commands are declared only in a *.command.ts: that's the one place effects run.",
  check: ({ filename, report }) => {
    if (filename.endsWith(".command.ts")) {
      return {}
    }
    return {
      CallExpression: (node) => {
        if (isCommandService(node.callee)) {
          report(node)
        }
      }
    }
  }
})

export const ComponentPartsRule = Rule.make({
  id: "component-parts",
  description: RuleDescription.make({
    title: "Component parts",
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
        code: `import type { TodoListDef } from "./todo-list.component.ts"

export const update = (def: typeof TodoListDef) => def.update({})`
      }),
      RuleExample.make({
        title: "a value import of the component",
        file: "apps/web/client/src/feature/todo/todo-list.view.ts",
        code: `import { TodoListDef } from "./todo-list.component.ts"

export const view = (def: typeof TodoListDef) => def.view((h) => h.p("hi"))`,
        flags: TypeOnlyDefinitionLint
      }),
      RuleExample.make({
        title: "a command outside a command file",
        file: "apps/web/client/src/feature/todo/todo-list.update.ts",
        code: `import { Command } from "@effect/ui"

export class SaveCommand extends Command.Service<SaveCommand>()("todos/Save", {}) {}`,
        flags: CommandsInCommandFilesLint
      })
    ]
  }),
  fileKinds: [ComponentFileKind, UpdateFileKind, ViewFileKind, CommandFileKind, QueryFileKind],
  linting: [TypeOnlyDefinitionLint, CommandsInCommandFilesLint]
})
