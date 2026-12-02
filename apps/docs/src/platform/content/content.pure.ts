import type {
  AreaPagesInputSchema,
  ExplorerFile,
  ExplorerSelectionInputSchema,
  FileTreeInputSchema,
  FileTreeNode,
  InlinePart,
  NeighboursInputSchema,
  Page,
  PagesInputSchema,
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
