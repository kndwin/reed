import type { Html } from "effect/ui/html"
import { Match } from "effect"
import { CodeBlock } from "../../components/ui/code-block.ts"
import { FileTree } from "../../components/ui/file-tree.ts"
import { HStack, VStack } from "../../components/ui/stack.ts"
import { Text } from "../../components/ui/text.ts"
import {
  getExpanded,
  getInlineParts,
  getSessionFolders,
  getSessionFrame,
  getSessionReport,
  getSessionTag,
  getSessionTree
} from "../content/content.pure.ts"
import type { CheckReport, SessionEntry } from "../content/content.schema.ts"

export interface SessionLinks<Msg> {
  readonly state: {
    readonly step: number
    readonly seen: number
    readonly paused: boolean
    readonly autoplay: boolean
    readonly agent: Agent
    readonly file: string | undefined
  }
  readonly folders: { readonly [path: string]: boolean }
  readonly hover: (step: number) => Msg
  readonly leave: Msg
  readonly pick: (agent: Agent) => Msg
  readonly toggle: (event: { readonly path: string; readonly open: boolean }) => Msg
  readonly select: (event: { readonly path: string }) => Msg
}

type Agent = "claude-code" | "codex" | "gemini-cli"

const agents: ReadonlyArray<{ readonly id: Agent; readonly label: string }> = [
  { id: "claude-code", label: "Claude Code" },
  { id: "codex", label: "Codex" },
  { id: "gemini-cli", label: "Gemini CLI" }
]

const getBullet = (entry: SessionEntry): string =>
  Match.value(entry.role).pipe(
    Match.when("agent", () => "reed-term-dot"),
    Match.when("check", () => (entry.clean && "reed-term-dot reed-term-good") || "reed-term-dot reed-term-bad"),
    Match.orElse(() => "reed-term-dot reed-term-tool")
  )

const AgentText = <Msg>(h: Html.H<Msg>, text: string) =>
  getInlineParts({ text }).map((part) =>
    Match.value(part.code).pipe(
      Match.when(true, () => h.span.class("reed-term-code").children(part.text)),
      Match.orElse(() => h.span.children(part.text))
    )
  )

const CheckLines = <Msg>(h: Html.H<Msg>, entry: SessionEntry) => {
  const lines = entry.text.split("\n")
  return [
    ...lines
      .slice(0, -1)
      .map((line) => line.split("  ").slice(0, 2))
      .map(([where = "", rule = ""]) =>
        h.div.class("reed-term-bad").children(`✗ ${where.split("/").at(-1) ?? where}  ${rule}`)
      ),
    h.div.class((entry.clean && "reed-term-good") || "reed-term-muted").children(lines.at(-1) ?? "")
  ]
}

const EntryBody = <Msg>(h: Html.H<Msg>, entry: SessionEntry) =>
  Match.value(entry.role).pipe(
    Match.when("user", () => [h.div.class("reed-term-prompt").children(entry.text)]),
    Match.when("agent", () => [
      h.div
        .class("reed-term-row")
        .children(h.span.class(getBullet(entry)), h.span.children(...AgentText(h, entry.text)))
    ]),
    Match.when("check", () => [
      h.div
        .class("reed-term-row")
        .children(h.span.class(getBullet(entry)), h.span.children(h.strong.children("Bash"), "(pnpm reed check)")),
      h.div.class("reed-term-result").children(h.div.children(...CheckLines(h, entry)))
    ]),
    Match.orElse(() => {
      const [call = "", result = ""] = entry.text.split("\n")
      const [tool = "", ...rest] = call.split("(")
      return [
        h.div
          .class("reed-term-row")
          .children(h.span.class(getBullet(entry)), h.span.children(h.strong.children(tool), `(${rest.join("(")}`)),
        h.div.class("reed-term-result reed-term-muted").children(result)
      ]
    })
  )

const Entry = <Msg>(h: Html.H<Msg>, entry: SessionEntry, index: number, links: SessionLinks<Msg>) =>
  h.button
    .class("reed-term-entry")
    .attr("type", "button")
    .attr("aria-current", (index === links.state.step && "step") || undefined)
    .attr("data-future", (index > links.state.step && "true") || undefined)
    .attr("aria-label", `Show step ${index + 1}`)
    .on("pointerenter", () => links.hover(index))
    .on("focus", () => links.hover(index))
    .on("click", () => links.hover(index))
    .children(...EntryBody(h, entry))

const Report = <Msg>(h: Html.H<Msg>, report: CheckReport, key: string) =>
  h.div
    .key(key)
    .class("reed-session-report")
    .attr("data-clean", (report.clean && "true") || undefined)
    .attr("role", "status")
    .children(
      HStack(h.div, { gap: "2", align: "baseline", wrap: true }).children(
        Text(h.strong, { size: "2", tone: (report.clean && "default") || "danger" }).children(
          (report.clean && "✓ reed check passed") || "✗ reed check failed"
        ),
        Text(h.span, { size: "1", mono: true, tone: "muted" }).children(report.summary)
      ),
      ...report.findings.map((finding) =>
        VStack(h.div, { gap: "0" }).children(
          HStack(h.div, { gap: "2", wrap: true }).children(
            Text(h.span, { size: "1", mono: true }).children(finding.where),
            Text(h.span, { size: "1", mono: true, tone: "danger" }).children(finding.rule)
          ),
          Text(h.span, { size: "1", tone: "muted" }).children(finding.message)
        )
      )
    )

export const Session = <Msg>(
  h: Html.H<Msg>,
  key: string,
  block: { readonly title: string; readonly entries: ReadonlyArray<SessionEntry> },
  links: SessionLinks<Msg>
) => {
  const { step, seen, file: chosen } = links.state
  const entry = block.entries[step]
  const frame = getSessionFrame({ entries: block.entries, step, chosen })
  if (entry === undefined || frame === undefined) {
    return h.div
  }
  const report = getSessionReport({ entries: block.entries, step })
  return h.div
    .class("reed-session")
    .on("pointerleave", () => links.leave)
    .children(
      VStack(h.div, { gap: "2" })
        .class("reed-session-files")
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
            selected: frame.file.path,
            onToggle: links.toggle,
            onSelect: links.select
          })
        ),
      h.div.class("reed-session-code").children(
        h.div
          .class("reed-session-scroll")
          .attr("data-editing", (frame.editing && "true") || undefined)
          .children(
            HStack(h.div, { gap: "2", align: "baseline", wrap: true })
              .attr("style", "padding:0 0 0.5rem")
              .children(
                Text(h.span, { size: "2", weight: "semibold" }).children(
                  frame.file.path.split("/").at(-1) ?? frame.file.path
                ),
                Text(h.span, {
                  size: "1",
                  mono: true,
                  tone: (["flagged", "deleted"].includes(frame.file.state) && "danger") || "muted"
                }).children(getSessionTag({ file: frame.file }))
              ),
            CodeBlock(h, {
              code: frame.code,
              title: frame.file.path,
              language: "ts",
              lineNumbers: true,
              startLine: frame.startLine,
              marks: frame.marks,
              key: `${key}-${step}-${frame.file.path}`
            })
          ),
        ...((report !== undefined && [Report(h, report, `${key}-report-${report.clean}`)]) || [])
      ),
      h.div
        .class("reed-term")
        .attr("data-paused", (links.state.paused && "true") || undefined)
        .attr("data-agent", links.state.agent)
        .children(
          h.div.class("reed-term-bar").children(
            h.span.class("reed-term-lights").attr("aria-hidden", "true").children(h.i, h.i, h.i),
            h.div
              .class("reed-term-agents")
              .attr("role", "group")
              .attr("aria-label", "Agent")
              .children(
                ...agents.map((agent) =>
                  h.button
                    .attr("type", "button")
                    .attr("aria-pressed", ((agent.id === links.state.agent && "true") || "false") as "true" | "false")
                    .on("click", () => links.pick(agent.id))
                    .children(agent.label)
                )
              )
          ),
          h.div
            .class("reed-term-log")
            .attr("aria-label", "Agent session: hover or focus a step to replay it")
            .children(
              h.div
                .class("reed-term-entries")
                .children(...block.entries.slice(0, seen + 1).map((item, index) => Entry(h, item, index, links)))
            ),
          h.div.class("reed-term-input").attr("aria-hidden", "true").children(h.span.class("reed-term-caret")),
          h.div
            .class("reed-term-hint")
            .children(
              (links.state.paused && links.state.autoplay && "paused · move away to resume") ||
                "hover a step to replay it"
            )
        )
    )
}
