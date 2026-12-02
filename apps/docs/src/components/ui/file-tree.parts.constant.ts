import * as Kit from "@weft/design-system/Kit"

const FileTreeDescriptor = Kit.make({
  name: "FileTree",
  parts: {
    root: { states: {} },
    group: { states: {} },
    item: { states: {} },
    row: { states: { selected: "[data-selected]", open: "[data-open]" } },
    chevron: { states: {} },
    name: { states: {} },
    tag: { states: {} }
  },
  vars: {},
  pseudo: ["hover", "focusVisible"]
})

export interface FileTreeParts extends Kit.Type<typeof FileTreeDescriptor> {}
export const FileTreeParts: FileTreeParts = FileTreeDescriptor
