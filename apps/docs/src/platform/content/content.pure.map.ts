import { Match } from "effect"
import type { Block, BlockInputSchema, PageInputSchema } from "./content.schema.ts"

const getFence = ({ code }: { readonly code: string }) =>
  "`".repeat(Math.max(3, ...[...code.matchAll(/`+/g)].map((match) => match[0].length + 1)))

const getInfo = ({ language, title }: { readonly language: string; readonly title: string | undefined }) =>
  [
    Match.value(language).pipe(
      Match.when("shell", () => "bash"),
      Match.when("plain", () => "text"),
      Match.orElse(() => language)
    ),
    ...Match.value(title).pipe(
      Match.when(undefined, () => []),
      Match.orElse((name) => [`title="${name}"`])
    )
  ].join(" ")

const getCode = ({
  code,
  language,
  title
}: {
  readonly code: string
  readonly language: string
  readonly title?: string | undefined
}) => {
  const fence = getFence({ code })
  return `${fence}${getInfo({ language, title })}\n${code.trimEnd()}\n${fence}`
}

const getCell = ({ text }: { readonly text: string }) => text.replaceAll("|", "\\|").replaceAll("\n", " ")

const getRow = ({ cells }: { readonly cells: ReadonlyArray<string> }) =>
  `| ${cells.map((text) => getCell({ text })).join(" | ")} |`

export const mapBlockToMarkdown = ({ block }: typeof BlockInputSchema.Type): string =>
  Match.value(block).pipe(
    Match.tagsExhaustive({
      Text: ({ text }) => text,
      Notice: ({ text }) => `> ${text}`,
      List: ({ items }) => items.map((item) => `- ${item}`).join("\n"),
      Table: ({ head, rows }) =>
        [
          getRow({ cells: head }),
          getRow({ cells: head.map(() => ":--") }),
          ...rows.map((cells) => getRow({ cells }))
        ].join("\n"),
      Code: ({ code, language, title }) => getCode({ code, language, title }),
      Files: ({ files }) =>
        files.map((file) => getCode({ code: file.code, language: file.language, title: file.name })).join("\n\n"),
      Entries: ({ entries }) =>
        entries
          .map((entry) =>
            [
              `### ${entry.title}`,
              entry.text,
              ...Match.value(entry.code).pipe(
                Match.when(undefined, () => []),
                Match.orElse((code) => [getCode({ code, language: "ts" })])
              )
            ].join("\n\n")
          )
          .join("\n\n"),
      Examples: ({ examples }) =>
        examples
          .map((example) =>
            [
              Match.value(example.flags).pipe(
                Match.when(undefined, () => `### ✓ passes: ${example.title}`),
                Match.orElse((lint) => `### ✗ flagged by \`${lint}\`: ${example.title}`)
              ),
              getCode({ code: example.code, language: "ts", title: example.file })
            ].join("\n\n")
          )
          .join("\n\n"),
      Diagram: ({ title, idle, steps }) =>
        [`**${title}**`, `0. ${idle}`, ...steps.map((step, index) => `${index + 1}. ${step.caption}`)].join("\n"),
      Session: ({ title, entries }) =>
        [
          `**${title}**`,
          ...entries.map((entry) =>
            Match.value(entry.role).pipe(
              Match.when("user", () => `> **You:** ${entry.text}`),
              Match.when("agent", () => `> **Agent:** ${entry.text}`),
              Match.when("edit", () => `> _edit_ ${entry.text}`),
              Match.orElse(() => getCode({ code: `$ pnpm reed check\n${entry.text}`, language: "shell" }))
            )
          )
        ].join("\n\n"),
      Explorer: ({ title, files }) =>
        [
          getCode({
            code: files
              .map((file) => [file.path, file.kind, file.note].filter((part) => part !== undefined).join("  ·  "))
              .join("\n"),
            language: "plain",
            title
          }),
          ...files.map((file) => getCode({ code: file.code, language: file.language, title: file.path }))
        ].join("\n\n")
    })
  )

const getBlocks = ({ blocks }: { readonly blocks: ReadonlyArray<Block> }) =>
  blocks.map((block) => mapBlockToMarkdown({ block }))

export const mapPageToMarkdown = ({ page }: typeof PageInputSchema.Type): string =>
  [
    `# ${page.hero?.name ?? page.title}`,
    page.hero?.tagline ?? page.lead,
    ...getBlocks({ blocks: page.intro }),
    ...page.sections.map((section) => [`## ${section.heading}`, ...getBlocks({ blocks: section.blocks })].join("\n\n"))
  ].join("\n\n") + "\n"
