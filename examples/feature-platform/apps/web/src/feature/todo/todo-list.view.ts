import { Match } from "effect"
import { AsyncResult } from "effect/reactivity"
import type { TodoListDef } from "./todo-list.component.ts"
import { getRemainingLabel, getVisibleTodos } from "./todo-list.pure.ts"
import { TodoListMessageSchema as Msg, TodoFilterSchema } from "./todo-list.schema.ts"

export const view = (def: typeof TodoListDef) =>
  def.view((h, model) =>
    h.main.class("todo").children(
      h.h1("Todos"),
      h.form
        .on("submit", () => Msg.SubmittedDraft())
        .children(
          h.input
            .attrs({ "aria-label": "New todo", placeholder: "What needs doing?" })
            .value(model.draft)
            .on("input", ({ value }) => Msg.UpdatedDraft({ value })),
          h.button.attr("type", "submit").children("Add")
        ),
      h.nav.children(
        ...TodoFilterSchema.literals.map((filter) =>
          h.button
            .key(filter)
            .attr("aria-pressed", String(model.filter === filter) as "true" | "false")
            .on("click", Msg.ClickedFilter({ filter }))
            .children(filter)
        )
      ),
      AsyncResult.match(h.queries.todos, {
        onInitial: () => h.p.class("muted").children("Loading…"),
        onFailure: () => h.p.class("error").children("The todos couldn't be loaded."),
        onSuccess: ({ value: todos }) =>
          h.div.children(
            h.ul.children(
              ...getVisibleTodos({ todos, filter: model.filter }).map((todo) =>
                h.li
                  .key(todo.id)
                  .class((todo.done && "done") || "")
                  .children(
                    h.label.children(
                      h.input
                        .attr("type", "checkbox")
                        .checked(todo.done)
                        .on("change", () => Msg.ToggledTodo({ id: todo.id, done: !todo.done })),
                      h.span.children(todo.title)
                    ),
                    h.button
                      .attr("aria-label", `Remove ${todo.title}`)
                      .on("click", Msg.ClickedRemove({ id: todo.id }))
                      .children("×")
                  )
              )
            ),
            h.p.class("muted").children(getRemainingLabel({ todos }))
          )
      }),
      Match.value(model.error).pipe(
        Match.when("", () => null),
        Match.orElse((error) => h.p.class("error").children(error))
      )
    )
  )
