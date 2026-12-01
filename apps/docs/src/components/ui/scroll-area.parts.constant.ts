import * as Kit from "@weft/design-system/Kit"

const ScrollAreaDescriptor = Kit.make({
  name: "ScrollArea",
  parts: {
    root: { states: {} },
    viewport: { states: {} },
    content: { states: {} },
    scrollbar: {
      states: {
        scrolling: "[data-scrolling]",
        hovering: "[data-hovering]",
        horizontal: "[data-orientation=horizontal]"
      }
    },
    thumb: { states: { horizontal: "[data-orientation=horizontal]" } }
  },
  vars: {},
  pseudo: ["hover"]
})

export interface ScrollAreaParts extends Kit.Type<typeof ScrollAreaDescriptor> {}
export const ScrollAreaParts: ScrollAreaParts = ScrollAreaDescriptor
