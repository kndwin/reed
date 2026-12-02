import type {
  AreaPagesInputSchema,
  DemoFolder,
  DemoFoldersInputSchema,
  DemoNextInputSchema,
  DemoOutputInputSchema,
  DemoStepInputSchema,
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

export const getDemoStep = ({ count, chosen }: typeof DemoStepInputSchema.Type): number => {
  const index = Number.parseInt(chosen ?? "1", 10) - 1
  return Math.min(Math.max(index || 0, 0), Math.max(count - 1, 0))
}

export const getDemoFolders = ({ files }: typeof DemoFoldersInputSchema.Type): ReadonlyArray<DemoFolder> =>
  [...new Set(files.map((file) => file.path.split("/").slice(0, -1).join("/")))].map((folder) => ({
    folder,
    files: files.filter((file) => file.path.split("/").slice(0, -1).join("/") === folder)
  }))

export const getDemoResult = ({ output }: typeof DemoOutputInputSchema.Type): string => {
  const count = Number.parseInt(output.split("\n").at(-1) ?? "", 10) || 0
  return `${count} finding${(count !== 1 && "s") || ""}`
}

export const getNextDemoStep = ({ page, chosen }: typeof DemoNextInputSchema.Type): string | undefined => {
  const demo = [...(page?.intro ?? []), ...(page?.sections ?? []).flatMap((section) => section.blocks)].find(
    (block) => block._tag === "Demo"
  )
  const count = (demo?._tag === "Demo" && demo.steps.length) || 0
  return (count > 0 && String(((getDemoStep({ count, chosen }) + 1) % count) + 1)) || undefined
}
