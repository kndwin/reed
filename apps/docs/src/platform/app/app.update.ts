import { Command, Router } from "@effect/ui"
import { Match } from "effect"
import { ClearCopiedPageCommand, CopyPageCommand } from "./app.command.ts"
import type { AppDef } from "./app.component.ts"
import { getPageMarkdown } from "./app.pure.ts"
import { AppRoute } from "./app.route.ts"

export const update = (def: typeof AppDef) =>
  def.update({
    ChangedRoute: ($, { route }) => $.evolve({ route, menu: false }),
    ToggledMenu: ($) => $.evolve({ menu: (menu) => !menu }),
    PressedCopyPage: ($) =>
      Match.value(getPageMarkdown({ route: $.model.route })).pipe(
        Match.when(undefined, () => $.model),
        Match.orElse((text) => $.run(CopyPageCommand.make({ text })))
      ),
    CopiedPage: ($) => $.evolve({ copied: true }).run(ClearCopiedPageCommand.make({})),
    CopyPageFailed: ($) => $.model,
    ClearedCopiedPage: ($) => $.evolve({ copied: false }),
    PressedMode: ($) =>
      $.run(
        Router.patchSearch(AppRoute, $.model.route, {
          mode: Match.value($.model.route.search.mode).pipe(
            Match.when("light", () => "dark" as const),
            Match.orElse(() => "light" as const)
          )
        }).pipe(Command.asNoop)
      )
  })
