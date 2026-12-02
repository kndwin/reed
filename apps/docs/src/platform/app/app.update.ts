import { Command, Router } from "@effect/ui"
import { Match } from "effect"
import { ClearCopiedPageCommand, CopyPageCommand } from "./app.command.ts"
import type { AppDef } from "./app.component.ts"
import { getMode, getOtherMode, getRoutePage } from "./app.pure.ts"
import { getNextDemoStep } from "../content/content.pure.ts"
import { getPageMarkdown } from "../markdown/markdown.pure.ts"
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
    ChangedSystemMode: ($, { mode }) => $.evolve({ system: mode }),
    PressedDemoStep: ($, { step }) =>
      $.evolve({ playing: false }).run(Router.patchSearch(AppRoute, $.model.route, { step }).pipe(Command.asNoop)),
    PressedDemoPlay: ($) => $.evolve({ playing: (playing) => !playing }),
    TickedDemo: ($) =>
      Match.value(
        getNextDemoStep({ page: getRoutePage({ route: $.model.route }), chosen: $.model.route.search.step })
      ).pipe(
        Match.when(undefined, () => $.model),
        Match.orElse((step) => $.run(Router.patchSearch(AppRoute, $.model.route, { step }).pipe(Command.asNoop)))
      ),
    PressedExplorerFile: ($, { file }) =>
      $.run(Router.patchSearch(AppRoute, $.model.route, { file }).pipe(Command.asNoop)),
    PressedMode: ($) => {
      const next = getOtherMode({ mode: getMode({ chosen: $.model.route.search.mode, system: $.model.system }) })
      return $.run(
        Router.patchSearch(AppRoute, $.model.route, {
          mode: Match.value(next === $.model.system).pipe(
            Match.when(true, () => undefined),
            Match.orElse(() => next)
          )
        }).pipe(Command.asNoop)
      )
    }
  })
