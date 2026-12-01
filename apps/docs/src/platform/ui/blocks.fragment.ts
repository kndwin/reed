import type { Html } from "@effect/ui/html"
import { Match } from "effect"
import { CodeBlock } from "../../components/ui/code-block.ts"
import { Grid } from "../../components/ui/grid.ts"
import { HStack, VStack } from "../../components/ui/stack.ts"
import { Section } from "../../components/ui/section.ts"
import { StepDiagram } from "../../components/ui/step-diagram.ts"
import { Text } from "../../components/ui/text.ts"
import { getInlineParts } from "../content/content.pure.ts"
import type { Block, Example } from "../content/content.schema.ts"

const cell = "padding:0.5rem 0.75rem;text-align:start;vertical-align:top;border-bottom:1px solid var(--gray-4)"
const inlineCode = "padding:0.0625rem 0.3125rem;border-radius:0.25rem;background:var(--gray-3);font-size:0.875em"

export const Inline = <Msg>(h: Html.H<Msg>, text: string) =>
  getInlineParts({ text }).map((part) =>
    Match.value(part.code).pipe(
      Match.when(true, () => Text(h.code, { mono: true }).attr("style", inlineCode).children(part.text)),
      Match.orElse(() => h.span.children(part.text))
    )
  )

export const Prose = <Msg>(h: Html.H<Msg>, text: string, muted: boolean) =>
  Text(h.p, { size: "3", tone: (muted && "muted") || "default" }).children(...Inline(h, text))

const ExampleCard = <Msg>(h: Html.H<Msg>, key: string, example: Example) =>
  Section(h.div, { surface: "card", pad: "3", gap: "2" }).children(
    HStack(h.div, { gap: "2", align: "center", wrap: true }).children(
      Match.value(example.flags).pipe(
        Match.when(undefined, () => Text(h.span, { weight: "semibold", tone: "accent" }).children("✓ passes")),
        Match.orElse((lint) =>
          Text(h.span, { weight: "semibold", tone: "danger" }).children(
            "✗ flagged by ",
            Text(h.code, { mono: true }).children(lint)
          )
        )
      ),
      Text(h.span, { tone: "muted" }).children(example.title)
    ),
    ...Match.value(example.file).pipe(
      Match.when(undefined, () => []),
      Match.orElse((file) => [Text(h.div, { size: "1", tone: "muted", mono: true }).children(file)])
    ),
    CodeBlock(h, { code: example.code, language: "ts", key })
  )

export const Blocks = <Msg>(h: Html.H<Msg>, key: string, blocks: ReadonlyArray<Block>) =>
  blocks.map((block, index) =>
    Match.value(block).pipe(
      Match.tag("Text", ({ text }) => Prose(h, text, false)),
      Match.tag("Notice", ({ text }) =>
        Section(h.div, { surface: "muted", pad: "4" }).children(Text(h.p, { size: "2" }).children(...Inline(h, text)))
      ),
      Match.tag("List", ({ items }) =>
        h.ul
          .attr("style", "margin:0;padding-inline-start:1.25rem;display:grid;gap:0.5rem")
          .children(...items.map((item) => Text(h.li, { size: "3" }).children(...Inline(h, item))))
      ),
      Match.tag("Table", ({ head, rows }) =>
        Section(h.div, { surface: "card", pad: "1" })
          .attr("style", "overflow-x:auto")
          .children(
            h.table
              .attr("style", "width:100%;border-collapse:collapse")
              .children(
                h.thead.children(
                  h.tr.children(
                    ...head.map((label) =>
                      h.th.attr("style", cell).children(Text(h.span, { size: "2", weight: "semibold" }).children(label))
                    )
                  )
                ),
                h.tbody.children(
                  ...rows.map((row) =>
                    h.tr.children(
                      ...row.map((value) =>
                        h.td.attr("style", cell).children(Text(h.span, { size: "2" }).children(...Inline(h, value)))
                      )
                    )
                  )
                )
              )
          )
      ),
      Match.tag("Code", ({ code, title, language }) => CodeBlock(h, { code, title, language, key: `${key}-${index}` })),
      Match.tag("Files", ({ files }) =>
        CodeBlock(h, { code: files[0]?.code ?? "", files, language: "ts", key: `${key}-${index}` })
      ),
      Match.tag("Entries", ({ entries }) =>
        VStack(h.div, { gap: "6" }).children(
          ...entries.map((entry, entryIndex) =>
            VStack(h.section, { gap: "2" }).children(
              Text(h.h3, { mono: true, weight: "semibold", size: "3" }).children(entry.title),
              Prose(h, entry.text, false),
              ...Match.value(entry.code).pipe(
                Match.when(undefined, () => []),
                Match.orElse((code) => [CodeBlock(h, { code, language: "ts", key: `${key}-${index}-${entryIndex}` })])
              )
            )
          )
        )
      ),
      Match.tag("Cards", ({ cards }) =>
        Grid(h.div, { columns: "3", gap: "3", stack: true }).children(
          ...cards.map((card) =>
            Section(h.div, { surface: "card", pad: "4", gap: "2" }).children(
              Text(h.span, { size: "1", tone: "accent", mono: true }).children(card.label),
              Text(h.h3, { size: "4", weight: "semibold" }).children(card.title),
              Text(h.p, { size: "2", tone: "muted" })
                .attr("style", "line-height:1.6")
                .children(...Inline(h, card.text))
            )
          )
        )
      ),
      Match.tag("Examples", ({ examples }) =>
        VStack(h.div, { gap: "3" }).children(
          ...examples.map((example, exampleIndex) => ExampleCard(h, `${key}-${index}-${exampleIndex}`, example))
        )
      ),
      Match.tag("Diagram", (diagram) => StepDiagram(h, { ...diagram, key: `${key}-${index}` })),
      Match.exhaustive
    )
  )
