import type { Rule } from "@kndwin/reed/Rule"
import type { RuleExample } from "@kndwin/reed/RuleExample"
import type { RuleFileKind } from "@kndwin/reed/RuleFileKind"
import type { Block, Example, Page, PageSection } from "../../platform/content/content.schema.ts"
import type {
  CatalogPageInputSchema,
  CategoryInputSchema,
  KindNameInputSchema,
  OriginRuleSchema,
  PathInputSchema,
  RepoPathInputSchema,
  RuleOrigin,
  RulePageInputSchema,
  RulesInputSchema,
  SourceFile,
  SourceFilesInputSchema
} from "./catalog.schema.ts"

export const getRepoPath = ({ path, base, root }: typeof RepoPathInputSchema.Type): string =>
  (path.startsWith("/") && `${root}${path}`) ||
  path
    .split("/")
    .reduce<ReadonlyArray<string>>(
      (parts, segment) => (segment === ".." && parts.slice(0, -1)) || (segment === "." && parts) || [...parts, segment],
      base.split("/")
    )
    .join("/")

const getFolder = ({ path }: { readonly path: string }): string => path.split("/").slice(0, -1).join("/")

const getGroupOrder = ({ group }: { readonly group: string }): number =>
  ["Registry", "This repo"].indexOf(group) + 1 || 3

const categories = ["Code style", "File kinds", "Client · effect-ui", "Server · Effect"]

export const getCategory = ({ rule }: typeof CategoryInputSchema.Type): string =>
  rule.description.text.category ?? "Other"

const getCategoryOrder = ({ rule }: { readonly rule: Rule }): number =>
  categories.indexOf(getCategory({ rule })) + 1 || categories.length + 1

const getFileRank = ({ path }: { readonly path: string }): number =>
  (path.endsWith(".rule.ts") && 1) || (path.endsWith(".rule-file-kind.ts") && 2) || 3

export const getOrigin = ({ path }: typeof PathInputSchema.Type): RuleOrigin => {
  const folder = getFolder({ path })
  if (folder.startsWith("packages/reed/registry/")) {
    return { folder, group: "Registry", addable: true }
  }
  if (folder.startsWith("+reed/")) {
    return { folder, group: "This repo", addable: false }
  }
  return { folder, group: folder.split("/+reed/")[0] ?? "Apps", addable: false }
}

export const getRules = ({ modules }: typeof RulesInputSchema.Type): ReadonlyArray<typeof OriginRuleSchema.Type> => {
  const found = Object.entries(modules).flatMap(([path, module]) =>
    Object.values(module)
      .filter((value): value is Rule => (value as { _tag?: unknown } | undefined)?._tag === "Rule")
      .map((rule) => ({ rule, origin: getOrigin({ path }) }))
  )
  const sorted = found.toSorted(
    (a, b) =>
      getGroupOrder({ group: a.origin.group }) - getGroupOrder({ group: b.origin.group }) ||
      a.rule.id.localeCompare(b.rule.id)
  )
  return sorted
    .filter((entry, index) => sorted.findIndex((other) => other.rule.id === entry.rule.id) === index)
    .toSorted(
      (a, b) =>
        getCategoryOrder({ rule: a.rule }) - getCategoryOrder({ rule: b.rule }) ||
        a.rule.description.text.title.localeCompare(b.rule.description.text.title)
    )
}

export const getSourceFiles = ({ sources, folder }: typeof SourceFilesInputSchema.Type): ReadonlyArray<SourceFile> => {
  const files = Object.entries(sources)
    .map(([path, code]) => ({ path, code }))
    .filter((file) => getFolder({ path: file.path }) === folder)
  return files.toSorted(
    (a, b) => getFileRank({ path: a.path }) - getFileRank({ path: b.path }) || a.path.localeCompare(b.path)
  )
}

export const getKindName = ({ kind }: typeof KindNameInputSchema.Type): string => kind.name ?? `*${kind.suffix ?? ""}`

const getKindRow = ({ kind }: { readonly kind: RuleFileKind }): ReadonlyArray<string> => [
  `\`${getKindName({ kind })}\``,
  (kind.pure && "yes") || "no",
  (kind.tested === "colocated" && "colocated") || (kind.test && "is a test") || "—",
  kind.exports?.expected ?? "—"
]

const getExample = ({ example }: { readonly example: RuleExample }): Example => ({
  title: example.title ?? ((example.flags !== undefined && "flagged") || "follows the rule"),
  code: example.code ?? (example.files ?? []).join("\n"),
  ...(example.file !== undefined && { file: example.file }),
  ...(example.flags !== undefined && { flags: example.flags.id })
})

const getSection = ({
  heading,
  blocks
}: {
  readonly heading: string
  readonly blocks: ReadonlyArray<Block>
}): ReadonlyArray<PageSection> => (blocks.length > 0 && [{ heading, blocks }]) || []

export const getRulePage = ({ rule, origin, files }: typeof RulePageInputSchema.Type): Page => {
  const text = rule.description.text
  const examples = rule.description.examples.map((example) => getExample({ example }))
  return {
    id: rule.id,
    area: "Rules",
    section: getCategory({ rule }),
    title: text.title,
    lead: text.summary,
    intro: [
      ...((text.points.length > 0 && [{ _tag: "List" as const, items: text.points }]) || []),
      ...((text.table !== undefined && [{ _tag: "Table" as const, head: text.table.head, rows: text.table.rows }]) ||
        [])
    ],
    sections: [
      ...text.sections.map((section) => ({
        heading: section.heading,
        blocks: section.paragraphs.map((paragraph) => ({ _tag: "Text" as const, text: paragraph }))
      })),
      ...getSection({
        heading: "File kinds",
        blocks:
          (rule.fileKinds.length > 0 && [
            {
              _tag: "Table" as const,
              head: ["kind", "pure", "tests", "exports"],
              rows: rule.fileKinds.map((kind) => getKindRow({ kind }))
            }
          ]) ||
          []
      }),
      ...getSection({
        heading: "Applies to",
        blocks:
          (rule.appliesTo !== undefined && [
            {
              _tag: "Text" as const,
              text: `Only ${rule.appliesTo.map((kind) => `\`${getKindName({ kind })}\``).join(", ")} files.`
            }
          ]) ||
          []
      }),
      ...getSection({
        heading: "Lints",
        blocks:
          (rule.linting.length > 0 && [
            {
              _tag: "Table" as const,
              head: ["lint", "engine", "message"],
              rows: rule.linting.map((lint) => [`\`${rule.id}/${lint.id}\``, lint.engine, lint.message])
            }
          ]) ||
          []
      }),
      ...getSection({
        heading: "Examples",
        blocks: (examples.length > 0 && [{ _tag: "Examples" as const, examples }]) || []
      }),
      ...getSection({
        heading: "Add it",
        blocks:
          (origin.addable && [
            { _tag: "Code" as const, language: "shell" as const, code: `pnpm reed add ${rule.id}` },
            {
              _tag: "Text" as const,
              text: `This copies \`${origin.folder}\` into your \`+reed/${rule.id}/\`. It's yours to change from there.`
            }
          ]) ||
          []
      }),
      {
        heading: "Source",
        blocks: [
          { _tag: "Text", text: `\`${origin.folder}/\`` },
          {
            _tag: "Files",
            files: files.map((file) => ({
              name: file.path.split("/").at(-1) ?? file.path,
              code: file.code,
              language: "ts" as const
            }))
          }
        ]
      }
    ]
  }
}

export const getCatalogPage = ({ rules }: typeof CatalogPageInputSchema.Type): Page => ({
  id: "all",
  area: "Rules",
  section: "Overview",
  title: "All rules",
  lead: "Every rule reed can find: the registry you copy from, this repo's own rules, and the rules each app adds for itself.",
  intro: [
    {
      _tag: "Table",
      head: ["rule", "says", "group", "from", "reed add"],
      rows: rules.map(({ rule, origin }) => [
        `\`${rule.id}\``,
        rule.description.text.title,
        getCategory({ rule }),
        origin.group,
        (origin.addable && "yes") || "no"
      ])
    },
    {
      _tag: "Notice",
      text: "This repo also follows the registry's rules, through copies in its root `+reed/`. Each one is listed once, from the registry, where `reed add` copies it from."
    }
  ],
  sections: []
})
