import type {
  AreaPagesInputSchema,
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
