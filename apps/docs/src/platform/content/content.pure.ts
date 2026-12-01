import type { InlinePart, Page } from "./content.schema.ts"

export const getInlineParts = ({ text }: { readonly text: string }): ReadonlyArray<InlinePart> =>
  text
    .split("`")
    .map((part, index) => ({ code: index % 2 === 1, text: part }))
    .filter((part) => part.text !== "")

export const getGroups = ({ pages }: { readonly pages: ReadonlyArray<Page> }): ReadonlyArray<string> => [
  ...new Set(pages.map((page) => page.group))
]

export const getNeighbours = ({
  pages,
  id
}: {
  readonly pages: ReadonlyArray<Page>
  readonly id: string
}): { readonly previous: Page | undefined; readonly next: Page | undefined } => {
  const index = pages.findIndex((page) => page.id === id)
  return { previous: pages[index - 1], next: (index >= 0 && pages[index + 1]) || undefined }
}
