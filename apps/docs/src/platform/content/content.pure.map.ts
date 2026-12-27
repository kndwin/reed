import { Array, Match } from "effect"
import type { Block, BlockInputSchema, PageInputSchema } from "./content.schema.ts"

const getFence = (code: string) =>
  "`".repeat(Math.max(3, ...[...code.matchAll(/`+/g)].map((match) => match[0].length + 1)))

const getInfo = (language: string, title: string | undefined) =>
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

const getCode = (code: string, language: string, title?: string) => {
  const fence = getFence(code)
  return `${fence}${getInfo(language, title)}\n${code.trimEnd()}\n${fence}`
}

const getCell = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ")

const getRow = (cells: ReadonlyArray<string>) => `| ${cells.map(getCell).join(" | ")} |`

export const mapBlockToMarkdown = ({ block }: typeof BlockInputSchema.Type): string =>
  Match.value(block).pipe(
    Match.tagsExhaustive({
      Text: ({ text }) => text,
      Notice: ({ text }) => `> ${text}`,
      List: ({ items }) => items.map((item) => `- ${item}`).join("\n"),
      Table: ({ head, rows }) => [getRow(head), getRow(head.map(() => ":--")), ...rows.map(getRow)].join("\n"),
      Code: ({ code, language, title }) => getCode(code, language, title),
      Files: ({ files }) => files.map((file) => getCode(file.code, file.language, file.name)).join("\n\n"),
      Entries: ({ entries }) =>
        entries
          .map((entry) =>
            [
              `### ${entry.title}`,
              entry.text,
              ...Match.value(entry.code).pipe(
                Match.when(undefined, () => []),
                Match.orElse((code) => [getCode(code, "ts")])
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
              getCode(example.code, "ts", example.file)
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
              Match.orElse(() => getCode(`$ pnpm reed check\n${entry.text}`, "shell"))
            )
          )
        ].join("\n\n"),
      Explorer: ({ title, files }) =>
        [
          getCode(
            files
              .map((file) => [file.path, file.kind, file.note].filter((part) => part !== undefined).join("  ·  "))
              .join("\n"),
            "plain",
            title
          ),
          ...files.map((file) => getCode(file.code, file.language, file.path))
        ].join("\n\n")
    })
  )

const getBlocks = (blocks: ReadonlyArray<Block>) => blocks.map((block) => mapBlockToMarkdown({ block }))

export const mapPageToMarkdown = ({ page }: typeof PageInputSchema.Type): string =>
  [
    `# ${page.hero?.name ?? page.title}`,
    page.hero?.tagline ?? page.lead,
    ...getBlocks(page.intro),
    ...page.sections.map((section) =>
      [
        `## ${section.heading}`,
        ...getBlocks(section.blocks),
        ...Array.fromNullishOr(section.link).map((link) => `[${link.label}](${link.href})`)
      ].join("\n\n")
    )
  ].join("\n\n") + "\n"
