import { describe, expect, it } from "@effect/vitest"
import {
  getAreaPages,
  getExplorerFile,
  getFileTree,
  getInlineParts,
  getNeighbours,
  getSections
} from "./content.pure.ts"
import type { Area, Page } from "./content.schema.ts"

const page = (id: string, area: Area, section: string): Page => ({
  id,
  area,
  section,
  title: id,
  lead: "",
  intro: [],
  sections: []
})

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

describe("getAreaPages", () => {
  it("keeps only the pages in one area, in order", () => {
    // Arrange
    const pages = [page("a", "Guide", "Start"), page("b", "Rules", "Registry"), page("c", "Guide", "Concepts")]

    // Act
    const guide = getAreaPages({ pages, area: "Guide" })

    // Assert
    expect(guide.map((found) => found.id)).toEqual(["a", "c"])
  })
})

describe("getSections", () => {
  it("lists each section once, in page order", () => {
    // Arrange
    const pages = [page("a", "Guide", "Start"), page("b", "Guide", "Concepts"), page("c", "Guide", "Start")]

    // Act
    const sections = getSections({ pages })

    // Assert
    expect(sections).toEqual(["Start", "Concepts"])
  })
})

describe("getNeighbours", () => {
  it("finds the pages before and after one", () => {
    // Arrange
    const pages = [page("a", "Guide", "Start"), page("b", "Guide", "Start"), page("c", "Guide", "Start")]

    // Act
    const first = getNeighbours({ pages, id: "a" })
    const middle = getNeighbours({ pages, id: "b" })
    const last = getNeighbours({ pages, id: "c" })

    // Assert
    expect([first.previous?.id, first.next?.id]).toEqual([undefined, "b"])
    expect([middle.previous?.id, middle.next?.id]).toEqual(["a", "c"])
    expect([last.previous?.id, last.next?.id]).toEqual(["b", undefined])
  })
})

describe("getFileTree", () => {
  it("nests paths into folders, folders first", () => {
    // Arrange
    const paths = ["reed.config.ts", "src/main.ts", "src/feature/a/a.pure.ts"]
    // Act
    const tree = getFileTree({ paths })
    // Assert
    expect(tree).toEqual([
      {
        name: "src",
        path: "src",
        children: [
          {
            name: "feature",
            path: "src/feature",
            children: [
              {
                name: "a",
                path: "src/feature/a",
                children: [{ name: "a.pure.ts", path: "src/feature/a/a.pure.ts", children: [] }]
              }
            ]
          },
          { name: "main.ts", path: "src/main.ts", children: [] }
        ]
      },
      { name: "reed.config.ts", path: "reed.config.ts", children: [] }
    ])
  })
})

describe("getExplorerFile", () => {
  it("shows the chosen file, else the block's open file", () => {
    // Arrange
    const files = ["a.ts", "b.ts"].map((path) => ({ path, code: path, language: "ts" as const }))
    // Act
    const shown = ["b.ts", "missing.ts", undefined].map(
      (chosen) => getExplorerFile({ files, open: "a.ts", chosen })?.path
    )
    // Assert
    expect(shown).toEqual(["b.ts", "a.ts", "a.ts"])
  })
})
