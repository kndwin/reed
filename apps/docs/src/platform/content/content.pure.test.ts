import { describe, expect, it } from "@effect/vitest"
import {
  getAreaPages,
  getDemoFolders,
  getDemoResult,
  getDemoStep,
  getNextDemoStep,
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

describe("getDemoStep", () => {
  it("reads the 1-based step from the URL, clamped to the steps there are", () => {
    // Arrange
    const chosen = [undefined, "2", "9", "0", "nope"]
    // Act
    const steps = chosen.map((step) => getDemoStep({ count: 4, chosen: step }))
    // Assert
    expect(steps).toEqual([0, 1, 3, 0, 0])
  })
})

describe("getDemoFolders", () => {
  it("groups files by their folder, in order", () => {
    // Arrange
    const files = ["a/x.ts", "b/y.ts", "a/z.ts"].map((path) => ({ path, kind: "pure", state: "kept" as const }))
    // Act
    const folders = getDemoFolders({ files })
    // Assert
    expect(folders.map((group) => [group.folder, group.files.map((file) => file.path)])).toEqual([
      ["a", ["a/x.ts", "a/z.ts"]],
      ["b", ["b/y.ts"]]
    ])
  })
})

describe("getDemoResult", () => {
  it("counts the findings on the output's last line", () => {
    // Arrange
    const outputs = [
      "0 finding(s) from 9 rules",
      "a.ts  x/y  msg\n1 finding(s) from 9 rules",
      "a\nb\n2 finding(s) from 9 rules"
    ]
    // Act
    const results = outputs.map((output) => getDemoResult({ output }))
    // Assert
    expect(results).toEqual(["0 findings", "1 finding", "2 findings"])
  })
})

describe("getNextDemoStep", () => {
  it("moves to the next step of the page's demo, and wraps", () => {
    // Arrange
    const step = {
      title: "t",
      clip: "c",
      caption: "",
      files: [],
      code: { name: "a.ts", code: "", language: "ts" as const },
      output: "",
      clean: true
    }
    const demo = { ...page("home", "Guide", "Start"), intro: [{ _tag: "Demo" as const, steps: [step, step, step] }] }
    // Act
    const next = [undefined, "2", "3"].map((chosen) => getNextDemoStep({ page: demo, chosen }))
    // Assert
    expect(next).toEqual(["2", "3", "1"])
    expect(getNextDemoStep({ page: page("other", "Guide", "Start"), chosen: undefined })).toBe(undefined)
  })
})
