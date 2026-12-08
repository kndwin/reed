import { Match } from "effect"
import type { FileTreeNode as WeftFileTreeNode } from "../../components/ui/file-tree.schema.ts"
import type {
  AreaPagesInputSchema,
  CheckReport,
  DiffLine,
  LineDiffInputSchema,
  SessionDelayInputSchema,
  SessionEntryInputSchema,
  SessionFrame,
  SessionFrameInputSchema,
  SessionStepInputSchema,
  ExpandedInputSchema,
  FolderPathsInputSchema,
  WeftTreeInputSchema,
  ExplorerFile,
  ExplorerSelectionInputSchema,
  FileTreeInputSchema,
  FileTreeNode,
  InlinePart,
  NeighboursInputSchema,
  Page,
  PagesInputSchema,
  SessionFile,
  SessionFileInputSchema,
  SessionFilesInputSchema,
  SessionOpenInputSchema,
  TextInputSchema
} from "./content.schema.ts"

export const getInlineParts = ({ text }: typeof TextInputSchema.Type): ReadonlyArray<InlinePart> =>
  text
    .split("`")
    .map((part, index) => ({ code: index % 2 === 1, text: part }))
    .filter((part) => part.text !== "")

export const getAreaPages = ({ pages, area }: typeof AreaPagesInputSchema.Type): ReadonlyArray<Page> =>
  pages.filter((page) => page.area === area)

export const getSections = ({ pages }: typeof PagesInputSchema.Type): ReadonlyArray<string> => [
  ...new Set(pages.map((page) => page.section))
]

export const getNeighbours = ({
  pages,
  id
}: typeof NeighboursInputSchema.Type): { readonly previous: Page | undefined; readonly next: Page | undefined } => {
  const index = pages.findIndex((page) => page.id === id)
  return { previous: (index > 0 && pages[index - 1]) || undefined, next: (index >= 0 && pages[index + 1]) || undefined }
}

const getTreeChildren = ({
  paths,
  prefix
}: {
  readonly paths: ReadonlyArray<string>
  readonly prefix: string
}): ReadonlyArray<FileTreeNode> => {
  const names = [...new Set(paths.map((path) => path.split("/")[0] ?? ""))]
  const nodes = names.map((name) => {
    const inside = paths.filter((path) => path.startsWith(`${name}/`)).map((path) => path.slice(name.length + 1))
    return { name, path: `${prefix}${name}`, children: getTreeChildren({ paths: inside, prefix: `${prefix}${name}/` }) }
  })
  return nodes.toSorted(
    (a, b) => Number(b.children.length > 0) - Number(a.children.length > 0) || a.name.localeCompare(b.name)
  )
}

export const getFileTree = ({ paths }: typeof FileTreeInputSchema.Type): ReadonlyArray<FileTreeNode> =>
  getTreeChildren({ paths, prefix: "" })

export const getExplorerFile = ({
  files,
  open,
  chosen
}: typeof ExplorerSelectionInputSchema.Type): ExplorerFile | undefined =>
  files.find((file) => file.path === chosen) ?? files.find((file) => file.path === open) ?? files[0]

const getLcsTable = ({
  before,
  after
}: {
  readonly before: ReadonlyArray<string>
  readonly after: ReadonlyArray<string>
}) => {
  const table = Array.from({ length: before.length + 1 }, () => Array.from({ length: after.length + 1 }, () => 0))
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      const row = table[i] ?? []
      row[j] = Match.value(before[i] === after[j]).pipe(
        Match.when(true, () => (table[i + 1]?.[j + 1] ?? 0) + 1),
        Match.orElse(() => Math.max(table[i + 1]?.[j] ?? 0, row[j + 1] ?? 0))
      )
    }
  }
  return table
}

const getLines = ({ code }: { readonly code: string }): ReadonlyArray<string> => (code === "" && []) || code.split("\n")

export const getLineDiff = ({ before, after }: typeof LineDiffInputSchema.Type): ReadonlyArray<DiffLine> => {
  const from = getLines({ code: before })
  const to = getLines({ code: after })
  const table = getLcsTable({ before: from, after: to })
  const lines: Array<DiffLine> = []
  let i = 0
  let j = 0
  while (i < from.length || j < to.length) {
    if (i < from.length && j < to.length && from[i] === to[j]) {
      lines.push({ text: to[j] ?? "", mark: undefined })
      i++
      j++
    } else if (j < to.length && (i === from.length || (table[i]?.[j + 1] ?? 0) >= (table[i + 1]?.[j] ?? 0))) {
      lines.push({ text: to[j] ?? "", mark: "added" })
      j++
    } else {
      lines.push({ text: from[i] ?? "", mark: "removed" })
      i++
    }
  }
  return lines
}

const getAfterCode = ({ file }: { readonly file: SessionFile }): string =>
  Match.value(file.state).pipe(
    Match.when("deleted", () => ""),
    Match.orElse(() => file.code)
  )

export const getSessionFrame = ({
  entries,
  step,
  chosen
}: typeof SessionFrameInputSchema.Type): SessionFrame | undefined => {
  const entry = entries[step]
  if (entry === undefined) {
    return undefined
  }
  const file = getSessionFile({ entry, chosen })
  if (file === undefined) {
    return undefined
  }
  const editing = entry.role === "edit" && file.path === entry.open && chosen === undefined
  const lines = Match.value(editing).pipe(
    Match.when(true, () =>
      getLineDiff({
        before: entries[step - 1]?.files.find((before) => before.path === file.path)?.code ?? "",
        after: getAfterCode({ file })
      })
    ),
    Match.orElse(() => file.code.split("\n").map((text, index) => ({ text, mark: file.marks[String(index + 1)] })))
  )
  const first = lines.findIndex((line) => line.mark !== undefined)
  const startLine = Match.value(chosen === undefined && first > 4).pipe(
    Match.when(true, () => first - 2),
    Match.orElse(() => 1)
  )
  return {
    file,
    editing,
    startLine,
    code: lines
      .slice(startLine - 1)
      .map((line) => line.text)
      .join("\n"),
    marks: Object.fromEntries(
      lines.flatMap((line, index) => (line.mark !== undefined && [[String(index + 1), line.mark] as const]) || [])
    )
  }
}

export const getCheckReport = ({ entry }: typeof SessionEntryInputSchema.Type): CheckReport => {
  const lines = entry.text.split("\n")
  return {
    clean: entry.clean,
    summary: lines.at(-1) ?? "",
    findings: lines.slice(0, -1).map((line) => {
      const [where = "", rule = "", ...message] = line.split("  ")
      return { where: where.split("/").at(-1) ?? where, rule, message: message.join(" ") }
    })
  }
}

export const getSessionReport = ({ entries, step }: typeof SessionStepInputSchema.Type): CheckReport | undefined => {
  const entry = entries[step]
  const before = entries[step - 1]
  return Match.value(entry?.role).pipe(
    Match.when("check", () => entry && getCheckReport({ entry })),
    Match.when(
      "agent",
      () => (before?.role === "check" && !before.clean && getCheckReport({ entry: before })) || undefined
    ),
    Match.orElse(() => undefined)
  )
}

export const getSessionDelay = ({ entry, last }: typeof SessionDelayInputSchema.Type): number =>
  Match.value(entry.role).pipe(
    Match.when("user", () => 2200),
    Match.when("agent", () => 3400),
    Match.when("edit", () => 2600),
    Match.orElse(() => (entry.clean && 3000) || 5600)
  ) + ((last && 4000) || 0)

const getFolder = ({ path }: { readonly path: string }): string => path.split("/").slice(0, -1).join("/")

export const getSessionFolders = ({ files }: typeof SessionFilesInputSchema.Type): ReadonlyArray<string> => [
  ...new Set(files.map((file) => getFolder({ path: file.path })))
]

export const getSessionTag = ({ file }: typeof SessionFileInputSchema.Type): string =>
  Match.value(file.state).pipe(
    Match.when("added", () => `${file.kind} · new`),
    Match.when("changed", () => `${file.kind} · edited`),
    Match.when("flagged", () => `${file.kind} ✗`),
    Match.when("deleted", () => `${file.kind} · deleted`),
    Match.orElse(() => file.kind)
  )

export const getSessionTree = ({ files }: typeof SessionFilesInputSchema.Type): ReadonlyArray<WeftFileTreeNode> =>
  getSessionFolders({ files }).map((folder) => ({
    name: folder,
    children: files
      .filter((file) => getFolder({ path: file.path }) === folder)
      .map((file) => ({ name: file.path.split("/").at(-1) ?? file.path, tag: getSessionTag({ file }) }))
  }))

export const getSessionFile = ({ entry, chosen }: typeof SessionOpenInputSchema.Type): SessionFile | undefined =>
  entry.files.find((file) => file.path === chosen) ?? entry.files.find((file) => file.path === entry.open)

export const getWeftTree = ({ nodes, files }: typeof WeftTreeInputSchema.Type): ReadonlyArray<WeftFileTreeNode> =>
  nodes.map((node) =>
    Match.value(node.children.length > 0).pipe(
      Match.when(true, () => ({ name: node.name, children: getWeftTree({ nodes: node.children, files }) })),
      Match.orElse(() => ({ name: node.name, tag: files.find((file) => file.path === node.path)?.kind }))
    )
  )

export const getFolderPaths = ({ nodes }: typeof FolderPathsInputSchema.Type): ReadonlyArray<string> =>
  nodes
    .filter((node) => node.children.length > 0)
    .flatMap((node) => [node.path, ...getFolderPaths({ nodes: node.children })])

export const getExpanded = ({
  folders,
  overrides,
  closed,
  shown
}: typeof ExpandedInputSchema.Type): ReadonlyArray<string> =>
  folders.filter(
    (folder) => overrides[folder] ?? (!closed.includes(folder) || shown?.startsWith(`${folder}/`) === true)
  )
