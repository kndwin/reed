import type { Html } from "effect/ui/html"
import { Match } from "effect"
import { CodeBlock } from "../../components/ui/code-block.ts"
import { FileTree } from "../../components/ui/file-tree.ts"
import { HStack, VStack } from "../../components/ui/stack.ts"
import { Text } from "../../components/ui/text.ts"
import {
  getDemoStep,
  getExpanded,
  getSessionFile,
  getSessionFolders,
  getSessionTag,
  getSessionTree
} from "../content/content.pure.ts"
import type { SessionEntry } from "../content/content.schema.ts"
import { Inline } from "./inline.fragment.ts"

export interface SessionLinks<Msg> {
  readonly step: string | undefined
  readonly file: string | undefined
  readonly folders: { readonly [path: string]: boolean }
  readonly href: (step: string) => string
  readonly press: (step: string) => Msg
  readonly toggle: (event: { readonly path: string; readonly open: boolean }) => Msg
  readonly select: (event: { readonly path: string }) => Msg
}

const panel = "min-width:0;padding:1rem"
const mono = "font-family:var(--font-mono, ui-monospace, monospace)"

const getBubbleStyle = (entry: SessionEntry): string =>
  Match.value(entry.role).pipe(
    Match.when("user", () => "align-self:flex-end;max-width:88%;background:var(--gray-12);color:var(--gray-1)"),
    Match.when("agent", () => "background:var(--gray-3)"),
    Match.orElse(() => `background:var(--gray-1);border:1px solid var(--gray-5);${mono};font-size:0.8125rem`)
  )

const getOutputTone = (entry: SessionEntry) => (entry.clean && "var(--green-11)") || "var(--danger-11)"

const Entry = <Msg>(h: Html.H<Msg>, entry: SessionEntry, index: number, current: number, links: SessionLinks<Msg>) => {
  const step = String(index + 1)
  const state =
    (index === current && "box-shadow:0 0 0 2px var(--gray-12);") || (index > current && "opacity:0.38;") || ""
  return h.a
    .attr("href", links.href(step))
    .attr("aria-current", (index === current && "step") || undefined)
    .attr(
      "style",
      `display:block;padding:0.5rem 0.75rem;border-radius:0.75rem;text-decoration:none;color:inherit;${getBubbleStyle(entry)};${state}`
    )
    .on("click", () => links.press(step), { preventDefault: true })
    .children(
      ...Match.value(entry.role).pipe(
        Match.when("edit", () => [
          h.span.attr("style", "color:var(--gray-11)").children("edit  "),
          h.span.children(entry.text)
        ]),
        Match.when("check", () => [
          h.div.attr("style", "color:var(--gray-11)").children("run  pnpm reed check"),
          h.div
            .attr(
              "style",
              `margin-top:0.25rem;white-space:pre-wrap;word-break:break-word;color:${getOutputTone(entry)}`
            )
            .children(entry.text)
        ]),
        Match.orElse(() => [Text(h.span, { size: "2" }).children(...Inline(h, entry.text))])
      )
    )
}

export const Session = <Msg>(
  h: Html.H<Msg>,
  key: string,
  block: { readonly title: string; readonly entries: ReadonlyArray<SessionEntry> },
  links: SessionLinks<Msg>
) => {
  const index = getDemoStep({ count: block.entries.length, chosen: links.step })
  const entry = block.entries[index]
  if (entry === undefined) {
    return h.div
  }
  const shown = getSessionFile({ entry, chosen: links.file })
  const next = String(((index + 1) % block.entries.length) + 1)
  return h.div
    .class("reed-session")
    .attr(
      "style",
      "display:grid;border:1px solid var(--gray-5);border-radius:1rem;overflow:hidden;background:var(--gray-1);text-align:start"
    )
    .children(
      VStack(h.div, { gap: "2" })
        .attr("style", `${panel};background:var(--gray-2)`)
        .children(
          Text(h.div, { size: "1", weight: "semibold", tone: "muted", caps: true }).children(block.title),
          FileTree(h, {
            label: "Files in the todo app",
            nodes: getSessionTree({ files: entry.files }),
            expanded: getExpanded({
              folders: getSessionFolders({ files: entry.files }),
              overrides: links.folders,
              closed: [],
              shown: undefined
            }),
            selected: shown?.path,
            onToggle: links.toggle,
            onSelect: links.select
          })
        ),
      VStack(h.div, { gap: "2" })
        .attr("style", panel)
        .children(
          ...Match.value(shown).pipe(
            Match.when(undefined, () => []),
            Match.orElse((file) => [
              HStack(h.div, { gap: "2", align: "baseline", wrap: true }).children(
                Text(h.span, { size: "2", weight: "semibold" }).children(file.path.split("/").at(-1) ?? file.path),
                Text(h.span, {
                  size: "1",
                  mono: true,
                  tone: (file.state === "flagged" && "danger") || "muted"
                }).children(getSessionTag({ file }))
              ),
              CodeBlock(h, {
                code: file.code,
                title: file.path,
                language: "ts",
                lineNumbers: true,
                marks: file.marks,
                key: `${key}-${index}-${file.path}`
              })
            ])
          )
        ),
      VStack(h.div, { gap: "2" })
        .attr("style", `${panel};border-inline-start:1px solid var(--gray-4)`)
        .children(
          Text(h.div, { size: "1", weight: "semibold", tone: "muted", caps: true }).children("Agent session"),
          ...block.entries.map((item, itemIndex) => Entry(h, item, itemIndex, index, links)),
          h.a
            .attr("href", links.href(next))
            .attr("style", "align-self:flex-start;margin-top:0.5rem;text-decoration:none;color:inherit")
            .on("click", () => links.press(next), { preventDefault: true })
            .children(
              Text(h.span, { size: "2", weight: "medium" }).children(
                (index + 1 < block.entries.length && "Next →") || "Start over ↺"
              )
            )
        )
    )
}
