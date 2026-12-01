import type { Rule } from "../../platform/rule/rule.make.ts"
import type { RuleFileKind } from "../../platform/rule/rule-file-kind.make.ts"
import type { RuleLint } from "../../platform/rule/rule-lint.make.ts"

const getKindLabel = (kind: RuleFileKind): string => `\`${kind.name ?? `*${kind.suffix ?? ""}`}\``

const getKindTraits = (kind: RuleFileKind): string =>
  [
    (kind.pure && "pure") || "",
    (kind.test && "test") || "",
    (kind.tested === "colocated" && "colocated test") || "",
    (kind.exports !== undefined && `exports named ${kind.exports.expected}`) || ""
  ]
    .filter((t) => t !== "")
    .join(", ")

const getLintTarget = (lint: RuleLint): string => {
  if (lint.engine === "builtin") {
    return `oxlint \`${lint.builtin}\``
  }
  return lint.engine
}

const getTable = (head: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<string>>): ReadonlyArray<string> => [
  `| ${head.join(" | ")} |`,
  `| ${head.map(() => ":--").join(" | ")} |`,
  ...rows.map((row) => `| ${row.join(" | ")} |`)
]

export const getRuleMarkdown = ({ rule, file }: { readonly rule: Rule; readonly file: string }): string => {
  const { text, examples } = rule.description
  const lines: Array<string> = [
    `<!-- generated from ${file.split("/").at(-1)} by \`rule docs\`: edit the .rule.ts, not this file -->`,
    "",
    `# ${text.title}`,
    "",
    text.summary,
    ""
  ]
  if (text.points.length > 0) {
    lines.push(...text.points.map((p) => `- ${p}`), "")
  }
  if (text.table !== undefined) {
    lines.push(...getTable(text.table.head, text.table.rows), "")
  }
  for (const section of text.sections) {
    lines.push(`## ${section.heading}`, "", ...section.paragraphs.flatMap((p) => [p, ""]))
  }
  if (rule.fileKinds.length > 0) {
    lines.push(
      "## File kinds",
      "",
      ...getTable(
        ["kind", "traits"],
        rule.fileKinds.map((k) => [getKindLabel(k), getKindTraits(k)])
      ),
      ""
    )
  }
  if (rule.appliesTo !== undefined) {
    lines.push(`Applies to ${rule.appliesTo.map(getKindLabel).join(", ")}.`, "")
  }
  if (rule.linting.length > 0) {
    lines.push(
      "## Lints",
      "",
      ...getTable(
        ["id", "runs in", "message"],
        rule.linting.map((l) => [`\`${rule.id}/${l.id}\``, getLintTarget(l), l.message])
      ),
      ""
    )
  }
  for (const example of examples) {
    const mark = (example.flags === undefined && "✅") || "❌"
    const flags = (example.flags !== undefined && ` → ${rule.id}/${example.flags.id}`) || ""
    const title = (example.title !== undefined && ` ${example.title}`) || ""
    lines.push(`## ${mark}${title}${flags}`, "")
    if (example.file !== undefined) {
      lines.push(`\`${example.file}\``, "")
    }
    if (example.files !== undefined) {
      lines.push("```text", ...example.files, "```", "")
    } else {
      lines.push("```ts", ...(example.code ?? "").split("\n"), "```", "")
    }
  }
  return `${lines.join("\n").trimEnd()}\n`
}
