import type { Html } from "@effect/ui/html"
import { Match } from "effect"
import { CodeBlock } from "../../components/ui/code-block.ts"
import { Section } from "../../components/ui/section.ts"
import { HStack, VStack } from "../../components/ui/stack.ts"
import { Text } from "../../components/ui/text.ts"
import { getDemoFolders, getDemoStep } from "../content/content.pure.ts"
import type { DemoFile, DemoStep } from "../content/content.schema.ts"
import { Inline } from "./inline.fragment.ts"

export interface DemoLinks<Msg> {
  readonly chosen: string | undefined
  readonly href: (step: string) => string
  readonly press: ((step: string) => Msg) | undefined
}

const mono = "font-family:var(--font-mono, ui-monospace, monospace)"

const getRowStyle = (file: DemoFile): string =>
  Match.value(file.state).pipe(
    Match.when("added", () => "background:var(--amber-3)"),
    Match.when("flagged", () => "background:var(--danger-3)"),
    Match.orElse(() => "")
  )

const StepLink = <Msg>(h: Html.H<Msg>, links: DemoLinks<Msg>, step: DemoStep, index: number, current: boolean) => {
  const value = String(index + 1)
  const link = h.a
    .attr("href", links.href(value))
    .attr("aria-current", (current && "step") || undefined)
    .attr(
      "style",
      `display:flex;gap:0.5rem;align-items:baseline;padding:0.375rem 0.75rem;border-radius:999px;text-decoration:none;color:inherit;border:1px solid var(--gray-5);${(current && "background:var(--gray-12);color:var(--gray-1);border-color:var(--gray-12)") || ""}`
    )
    .children(
      Text(h.span, { size: "1", mono: true }).attr("style", "opacity:0.7").children(value),
      Text(h.span, { size: "2", weight: "medium" }).children(step.title)
    )
  return Match.value(links.press).pipe(
    Match.when(undefined, () => link),
    Match.orElse((toMessage) => link.on("click", () => toMessage(value), { preventDefault: true }))
  )
}

const FileRow = <Msg>(h: Html.H<Msg>, file: DemoFile) =>
  HStack(h.div, { gap: "2", align: "baseline", justify: "between" })
    .attr("style", `padding:0.25rem 0.5rem;border-radius:0.375rem;${getRowStyle(file)}`)
    .children(
      Text(h.span, { size: "2", mono: true, tone: (file.state === "flagged" && "danger") || "default" })
        .attr("style", "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0")
        .children(file.path.split("/").at(-1) ?? file.path),
      Text(h.span, { size: "1", tone: (file.state === "flagged" && "danger") || "muted", mono: true })
        .attr("style", "white-space:nowrap;flex:none")
        .children(file.kind)
    )

export const Demo = <Msg>(h: Html.H<Msg>, key: string, steps: ReadonlyArray<DemoStep>, links: DemoLinks<Msg>) => {
  const index = getDemoStep({ count: steps.length, chosen: links.chosen })
  const step = steps[index]
  const next = String(((index + 1) % Math.max(steps.length, 1)) + 1)
  if (step === undefined) {
    return h.div
  }
  const shown = step
  return Section(h.div, { surface: "card", pad: "0", gap: "0" })
    .attr("style", "overflow:hidden;text-align:start")
    .children(
      VStack(h.div, { gap: "3" })
        .attr("style", "padding:1rem 1.25rem;border-bottom:1px solid var(--gray-4)")
        .children(
          HStack(h.nav, { gap: "2", wrap: true })
            .attr("aria-label", "Demo steps")
            .children(...steps.map((item, itemIndex) => StepLink(h, links, item, itemIndex, itemIndex === index))),
          HStack(h.div, { gap: "3", align: "baseline", justify: "between", wrap: true }).children(
            Text(h.p, { size: "3" })
              .attr("style", "margin:0;flex:1 1 20rem")
              .children(...Inline(h, shown.caption)),
            Match.value(links.press).pipe(
              Match.when(undefined, () => h.a.attr("href", links.href(next)).children("Next →")),
              Match.orElse((toMessage) =>
                h.a
                  .attr("href", links.href(next))
                  .attr("style", "white-space:nowrap;text-decoration:none;color:inherit")
                  .on("click", () => toMessage(next), { preventDefault: true })
                  .children(
                    Text(h.span, { size: "2", weight: "medium" }).children(
                      (index + 1 < steps.length && "Next →") || "Start over ↺"
                    )
                  )
              )
            )
          )
        ),
      HStack(h.div, { gap: "0", align: "stretch", wrap: true }).children(
        VStack(h.div, { gap: "3" })
          .attr("style", "flex:1 1 17rem;max-width:24rem;padding:1rem;border-inline-end:1px solid var(--gray-4)")
          .children(
            ...getDemoFolders({ files: shown.files }).map((group) =>
              VStack(h.div, { gap: "1" }).children(
                Text(h.div, { size: "1", tone: "muted", mono: true })
                  .attr("style", "padding:0 0.5rem")
                  .children(`${group.folder}/`),
                ...group.files.map((file) => FileRow(h, file))
              )
            )
          ),
        VStack(h.div, { gap: "3" })
          .attr("style", "flex:999 1 24rem;min-width:0;padding:1rem")
          .children(
            CodeBlock(h, {
              code: shown.code.code,
              title: shown.code.name,
              language: shown.code.language,
              key: `${key}-${index}`
            }),
            VStack(h.div, { gap: "1" })
              .attr(
                "style",
                `padding:0.75rem 1rem;border:1px solid var(--gray-4);border-radius:0.75rem;background:var(--gray-2);${mono}`
              )
              .children(
                Text(h.div, { size: "1", tone: "muted", mono: true }).children("$ pnpm reed check"),
                Text(h.pre, { size: "1", mono: true, tone: (shown.clean && "default") || "danger" })
                  .attr("style", "margin:0;white-space:pre-wrap;word-break:break-word")
                  .children(shown.output)
              )
          )
      )
    )
}
