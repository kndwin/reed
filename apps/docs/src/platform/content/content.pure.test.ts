import { describe, expect, it } from "vitest"
import { getGroups, getInlineParts, getNeighbours } from "./content.pure.ts"
import type { Page } from "./content.schema.ts"

const page = (id: string, group: string): Page => ({ id, group, title: id, lead: "", intro: [], sections: [] })

describe("getInlineParts", () => {
  it("splits text on backticks into prose and code", () => {
    // Arrange
    const text = "Use `Match` from `effect`."

    // Act
    const parts = getInlineParts({ text })

    // Assert
    expect(parts).toEqual([
      { code: false, text: "Use " },
      { code: true, text: "Match" },
      { code: false, text: " from " },
      { code: true, text: "effect" },
      { code: false, text: "." }
    ])
  })
})

describe("getGroups", () => {
  it("lists each group once, in page order", () => {
    // Arrange
    const pages = [page("a", "Guide"), page("b", "Rules"), page("c", "Guide")]

    // Act
    const groups = getGroups({ pages })

    // Assert
    expect(groups).toEqual(["Guide", "Rules"])
  })
})

describe("getNeighbours", () => {
  it("finds the pages before and after one", () => {
    // Arrange
    const pages = [page("a", "Guide"), page("b", "Guide"), page("c", "Guide")]

    // Act
    const first = getNeighbours({ pages, id: "a" })
    const middle = getNeighbours({ pages, id: "b" })

    // Assert
    expect([first.previous?.id, first.next?.id]).toEqual([undefined, "b"])
    expect([middle.previous?.id, middle.next?.id]).toEqual(["a", "c"])
  })
})
