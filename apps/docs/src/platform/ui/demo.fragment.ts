import type { Html } from "@effect/ui/html"
import { Match } from "effect"
import { CodeBlock } from "../../components/ui/code-block.ts"
import { Section } from "../../components/ui/section.ts"
import { HStack, VStack } from "../../components/ui/stack.ts"
import { Text } from "../../components/ui/text.ts"
import { getDemoFolders, getDemoResult, getDemoStep } from "../content/content.pure.ts"
import type { DemoFile, DemoStep } from "../content/content.schema.ts"
import { Inline } from "./inline.fragment.ts"

export interface DemoLinks<Msg> {
  readonly chosen: string | undefined
  readonly href: (step: string) => string
  readonly press: ((step: string) => Msg) | undefined
  readonly playing: boolean
  readonly toggle: Msg | undefined
}

const mono = "font-family:var(--font-mono, ui-monospace, monospace)"
const lane = "display:grid;grid-template-columns:var(--lane) minmax(0,1fr);align-items:center;gap:var(--lane-gap)"
const control =
  "display:inline-flex;align-items:center;justify-content:center;min-width:2rem;height:2rem;padding:0 0.625rem;border:1px solid var(--gray-5);border-radius:0.5rem;background:var(--gray-1);color:inherit;text-decoration:none;cursor:pointer;font:inherit"

const getRowStyle = (file: DemoFile): string =>
  Match.value(file.state).pipe(
    Match.when("added", () => "background:var(--amber-3)"),
    Match.when("flagged", () => "background:var(--danger-3)"),
    Match.orElse(() => "")
  )

const getClipStyle = (current: boolean, tone: "neutral" | "clean" | "flagged"): string =>
  [
    "display:block;padding:0.375rem 0.5rem;border-radius:0.375rem;text-decoration:none;color:inherit;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;border:1px solid ",
    Match.value(tone).pipe(
      Match.when("clean", () => "var(--green-6);background:var(--green-3)"),
      Match.when("flagged", () => "var(--danger-6);background:var(--danger-3)"),
      Match.orElse(() => "var(--gray-6);background:var(--gray-3)")
    ),
    (current && ";box-shadow:0 0 0 2px var(--gray-12)") || ";opacity:0.7"
  ].join("")

const StepAnchor = <Msg>(h: Html.H<Msg>, links: DemoLinks<Msg>, step: string, style: string, label: string) => {
  const anchor = h.a.attr("href", links.href(step)).attr("style", style).attr("aria-label", label)
  return Match.value(links.press).pipe(
    Match.when(undefined, () => anchor),
    Match.orElse((toMessage) => anchor.on("click", () => toMessage(step), { preventDefault: true }))
  )
}

const FileRow = <Msg>(h: Html.H<Msg>, file: DemoFile) =>
  HStack(h.div, { gap: "2", align: "baseline", justify: "between" })
    .attr("style", `padding:0.125rem 0.5rem;border-radius:0.375rem;${getRowStyle(file)}`)
    .children(
      Text(h.span, { size: "2", mono: true, tone: (file.state === "flagged" && "danger") || "default" })
        .attr("style", "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0")
        .children(file.path.split("/").at(-1) ?? file.path),
      Text(h.span, { size: "1", tone: (file.state === "flagged" && "danger") || "muted", mono: true })
        .attr("style", "white-space:nowrap;flex:none")
        .children(file.kind)
    )

const Timeline = <Msg>(h: Html.H<Msg>, steps: ReadonlyArray<DemoStep>, index: number, links: DemoLinks<Msg>) => {
  const count = steps.length
  const at = (step: number) => String(Math.min(Math.max(step, 0), count - 1) + 1)
  const columns = `display:grid;grid-template-columns:repeat(${count},minmax(0,1fr));gap:0.375rem`
  const playhead = `${((index + 0.5) / count) * 100}%`
  return VStack(h.div, { gap: "3" })
    .class("reed-timeline")
    .attr("style", "padding:0.875rem 1.25rem 1rem;border-top:1px solid var(--gray-4);background:var(--gray-2)")
    .children(
      HStack(h.div, { gap: "2", align: "center", justify: "between", wrap: true }).children(
        Text(h.div, { size: "1", mono: true, tone: "muted" }).children(`todo app · ${count} changes`),
        HStack(h.div, { gap: "1", align: "center" }).children(
          StepAnchor(h, links, at(0), control, "First change").children("⏮"),
          StepAnchor(h, links, at(index - 1), control, "Previous change").children("◀"),
          ...Match.value(links.toggle).pipe(
            Match.when(undefined, () => []),
            Match.orElse((toggle) => [
              h.button
                .attr("type", "button")
                .attr("style", `${control};background:var(--gray-12);color:var(--gray-1);border-color:var(--gray-12)`)
                .on("click", () => toggle)
                .children((links.playing && "❚❚ Pause") || "▶ Play")
            ])
          ),
          StepAnchor(h, links, at(index + 1), control, "Next change").children("▶|")
        ),
        Text(h.div, { size: "1", mono: true, tone: "muted" }).children(`${index + 1} / ${count}`)
      ),
      h.div.attr("style", lane).children(
        h.span,
        h.div.attr("style", `${columns};border-bottom:1px solid var(--gray-6);padding-bottom:0.25rem`).children(
          ...steps.map((_, stepIndex) =>
            Text(h.span, { size: "1", mono: true, tone: "muted" })
              .attr("style", "text-align:center")
              .children(`0:0${stepIndex + 1}`)
          )
        )
      ),
      h.div.attr("style", "position:relative;display:grid;gap:0.375rem").children(
        h.div
          .attr("style", lane)
          .children(
            Text(h.span, { size: "1", mono: true, tone: "muted" }).class("reed-lane-label").children("change"),
            h.div
              .attr("style", columns)
              .children(
                ...steps.map((step, stepIndex) =>
                  StepAnchor(
                    h,
                    links,
                    at(stepIndex),
                    getClipStyle(stepIndex === index, "neutral"),
                    step.title
                  ).children(Text(h.span, { size: "1", mono: true }).children(step.clip))
                )
              )
          ),
        h.div
          .attr("style", lane)
          .children(
            Text(h.span, { size: "1", mono: true, tone: "muted" }).class("reed-lane-label").children("reed check"),
            h.div
              .attr("style", columns)
              .children(
                ...steps.map((step, stepIndex) =>
                  StepAnchor(
                    h,
                    links,
                    at(stepIndex),
                    getClipStyle(stepIndex === index, (step.clean && "clean") || "flagged"),
                    `${step.title}: ${getDemoResult({ output: step.output })}`
                  ).children(
                    Text(h.span, { size: "1", mono: true }).children(
                      `${(step.clean && "✓") || "✗"} ${getDemoResult({ output: step.output })}`
                    )
                  )
                )
              )
          ),
        h.div
          .attr("aria-hidden", "true")
          .attr(
            "style",
            "position:absolute;top:-2rem;bottom:-0.25rem;right:0;left:calc(var(--lane) + var(--lane-gap));pointer-events:none"
          )
          .children(
            h.div
              .attr(
                "style",
                `position:absolute;top:0;bottom:0;left:${playhead};width:2px;margin-left:-1px;background:var(--gray-12);transition:left 0.3s ease`
              )
              .children(
                Text(h.span, { size: "1", mono: true })
                  .attr(
                    "style",
                    "position:absolute;top:0;left:50%;transform:translateX(-50%);padding:0.0625rem 0.375rem;border-radius:0.25rem;background:var(--gray-12);color:var(--gray-1);white-space:nowrap"
                  )
                  .children(`0:0${index + 1}`)
              )
          )
      )
    )
}

export const Demo = <Msg>(h: Html.H<Msg>, key: string, steps: ReadonlyArray<DemoStep>, links: DemoLinks<Msg>) => {
  const index = getDemoStep({ count: steps.length, chosen: links.chosen })
  const step = steps[index]
  if (step === undefined) {
    return h.div
  }
  const shown = step
  return Section(h.div, { surface: "card", pad: "0", gap: "0" })
    .attr("style", "overflow:hidden;text-align:start")
    .children(
      VStack(h.div, { gap: "1" })
        .attr("style", "padding:1rem 1.25rem;border-bottom:1px solid var(--gray-4)")
        .children(
          Text(h.h2, { size: "4", weight: "semibold" })
            .attr("style", "margin:0")
            .children(`${index + 1}. ${shown.title}`),
          Text(h.p, { size: "3", tone: "muted" })
            .attr("style", "margin:0")
            .children(...Inline(h, shown.caption))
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
      ),
      Timeline(h, steps, index, links)
    )
}
