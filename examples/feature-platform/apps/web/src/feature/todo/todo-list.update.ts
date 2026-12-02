import { Match } from "effect"
import { AddTodoCommand, RemoveTodoCommand, ToggleTodoCommand } from "./todo-list.command.ts"
import type { TodoListDef } from "./todo-list.component.ts"

export const update = (def: typeof TodoListDef) =>
  def.update({
    UpdatedDraft: ($, { value }) => $.evolve({ draft: value }),
    SubmittedDraft: ($) =>
      Match.value($.model.draft.trim()).pipe(
        Match.when("", () => $.model),
        Match.orElse((title) => $.evolve({ draft: "", error: "" }).run(AddTodoCommand.make({ title })))
      ),
    ToggledTodo: ($, { id, done }) => $.evolve({ error: "" }).run(ToggleTodoCommand.make({ id, done })),
    ClickedRemove: ($, { id }) => $.evolve({ error: "" }).run(RemoveTodoCommand.make({ id })),
    ClickedFilter: ($, { filter }) => $.evolve({ filter }),
    SucceededChangeTodos: ($) => $.model,
    FailedChangeTodos: ($, { reason }) => $.evolve({ error: reason })
  })
