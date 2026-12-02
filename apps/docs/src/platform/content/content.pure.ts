import { Match } from "effect"
import type { FileTreeNode as WeftFileTreeNode } from "../../components/ui/file-tree.schema.ts"
import type {
  AreaPagesInputSchema,
  DemoStepInputSchema,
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

const getTreeChildren = (paths: ReadonlyArray<string>, prefix: string): ReadonlyArray<FileTreeNode> => {
  const names = [...new Set(paths.map((path) => path.split("/")[0] ?? ""))]
  const nodes = names.map((name) => {
    const inside = paths.filter((path) => path.startsWith(`${name}/`)).map((path) => path.slice(name.length + 1))
    return { name, path: `${prefix}${name}`, children: getTreeChildren(inside, `${prefix}${name}/`) }
  })
  return nodes.toSorted(
    (a, b) => Number(b.children.length > 0) - Number(a.children.length > 0) || a.name.localeCompare(b.name)
  )
}

export const getFileTree = ({ paths }: typeof FileTreeInputSchema.Type): ReadonlyArray<FileTreeNode> =>
  getTreeChildren(paths, "")

export const getExplorerFile = ({
  files,
  open,
  chosen
}: typeof ExplorerSelectionInputSchema.Type): ExplorerFile | undefined =>
  files.find((file) => file.path === chosen) ?? files.find((file) => file.path === open) ?? files[0]

export const getDemoStep = ({ count, chosen }: typeof DemoStepInputSchema.Type): number => {
  const index = Number.parseInt(chosen ?? "1", 10) - 1
  return Math.min(Math.max(index || 0, 0), Math.max(count - 1, 0))
}

const getFolder = (path: string): string => path.split("/").slice(0, -1).join("/")

export const getSessionFolders = ({ files }: typeof SessionFilesInputSchema.Type): ReadonlyArray<string> => [
  ...new Set(files.map((file) => getFolder(file.path)))
]

export const getSessionTag = ({ file }: typeof SessionFileInputSchema.Type): string =>
  Match.value(file.state).pipe(
    Match.when("added", () => `${file.kind} · new`),
    Match.when("changed", () => `${file.kind} · edited`),
    Match.when("flagged", () => `${file.kind} ✗`),
    Match.orElse(() => file.kind)
  )

export const getSessionTree = ({ files }: typeof SessionFilesInputSchema.Type): ReadonlyArray<WeftFileTreeNode> =>
  getSessionFolders({ files }).map((folder) => ({
    name: folder,
    children: files
      .filter((file) => getFolder(file.path) === folder)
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
