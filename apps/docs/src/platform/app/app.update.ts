import { Command, Router } from "effect/ui"
import { Match } from "effect"
import { ClearCopiedPageCommand, CopyPageCommand } from "./app.command.ts"
import type { AppDef } from "./app.component.ts"
import { getMode, getOtherMode } from "./app.pure.ts"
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
    TickedSession: ($, { next }) =>
      $.evolve({
        session: (session) => ({
          ...session,
          step: next,
          seen: (next > 0 && Math.max(session.seen, next)) || 0,
          file: undefined
        })
      }),
    HoveredSessionEntry: ($, { step }) =>
      $.evolve({ session: (session) => ({ ...session, step, paused: true, file: undefined }) }),
    PressedAgent: ($, { agent }) => $.evolve({ session: (session) => ({ ...session, agent }) }),
    LeftSession: ($) => $.evolve({ session: (session) => ({ ...session, paused: !session.autoplay }) }),
    ToggledFolder: ($, { path, open }) => $.evolve({ folders: (folders) => ({ ...folders, [path]: open }) }),
    PressedSessionFile: ($, { path }) => $.evolve({ session: (session) => ({ ...session, file: path, paused: true }) }),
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
