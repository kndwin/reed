import { describe, expect, it } from "@effect/vitest"
import {
  getAreaPages,
  getCheckReport,
  getLineDiff,
  getSessionDelay,
  getSessionFrame,
  getSessionReport,
  getExpanded,
  getFolderPaths,
  getWeftTree,
  getSessionFile,
  getSessionTree,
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

const sessionFile = (path: string, state: "kept" | "added" | "changed" | "flagged" | "deleted") => ({
  path,
  kind: "service",
  state,
  code: path,
  marks: {}
})

describe("getSessionTree", () => {
  it("groups files under their folders, tagged with their kind and what happened to them", () => {
    // Arrange
    const files = [
      sessionFile("api/todo/a.service.ts", "kept"),
      sessionFile("api/todo/b.service.ts", "flagged"),
      sessionFile("web/c.service.ts", "added")
    ]
    // Act
    const tree = getSessionTree({ files })
    // Assert
    expect(tree).toEqual([
      {
        name: "api/todo",
        children: [
          { name: "a.service.ts", tag: "service" },
          { name: "b.service.ts", tag: "service ✗" }
        ]
      },
      { name: "web", children: [{ name: "c.service.ts", tag: "service · new" }] }
    ])
  })
})

describe("getSessionFile", () => {
  it("shows the chosen file when the entry has it, else the entry's own", () => {
    // Arrange
    const entry = {
      role: "edit" as const,
      text: "",
      clean: true,
      open: "a.ts",
      files: [sessionFile("a.ts", "kept"), sessionFile("b.ts", "changed")]
    }
    // Act
    const shown = ["b.ts", "gone.ts", undefined].map((chosen) => getSessionFile({ entry, chosen })?.path)
    // Assert
    expect(shown).toEqual(["b.ts", "a.ts", "a.ts"])
  })
})

describe("getWeftTree", () => {
  it("turns a file tree into File Tree nodes, tagging files with their kind", () => {
    // Arrange
    const files = [{ path: "src/a.pure.ts", code: "", language: "ts" as const, kind: "pure" }]
    const nodes = getFileTree({ paths: ["src/a.pure.ts"] })
    // Act
    const tree = getWeftTree({ nodes, files })
    // Assert
    expect(tree).toEqual([{ name: "src", children: [{ name: "a.pure.ts", tag: "pure" }] }])
  })
})

describe("getFolderPaths", () => {
  it("lists every folder, nested ones included", () => {
    // Arrange
    const nodes = getFileTree({ paths: ["a/b/c.ts", "a/d.ts", "e.ts"] })
    // Act
    const folders = getFolderPaths({ nodes })
    // Assert
    expect(folders).toEqual(["a", "a/b"])
  })
})

describe("getExpanded", () => {
  it("opens folders unless closed by default, keeps the shown file's folders open, and lets a toggle win", () => {
    // Arrange
    const folders = ["a", "b", "c", "d"]
    // Act
    const expanded = getExpanded({ folders, overrides: { d: false }, closed: ["b", "c"], shown: "c/x.ts" })
    // Assert
    expect(expanded).toEqual(["a", "c"])
  })
})

describe("getLineDiff", () => {
  it("keeps shared lines and marks the ones added and removed", () => {
    // Arrange
    const before = "a\nb\nc"
    const after = "a\nx\nc\nd"
    // Act
    const lines = getLineDiff({ before, after })
    // Assert
    expect(lines).toEqual([
      { text: "a", mark: undefined },
      { text: "x", mark: "added" },
      { text: "b", mark: "removed" },
      { text: "c", mark: undefined },
      { text: "d", mark: "added" }
    ])
  })

  it("treats an empty file as having no lines", () => {
    // Arrange
    const before = ""
    // Act
    const lines = getLineDiff({ before, after: "a" })
    // Assert
    expect(lines).toEqual([{ text: "a", mark: "added" }])
  })
})

const entryOf = (
  role: "user" | "agent" | "edit" | "check",
  files: ReadonlyArray<ReturnType<typeof sessionFile>>,
  text = "",
  clean = true
) => ({ role, text, clean, open: "a.ts", files })

describe("getSessionFrame", () => {
  it("shows an edit as the diff from the step before", () => {
    // Arrange
    const entries = [
      entryOf("user", [{ ...sessionFile("a.ts", "kept"), code: "a\nb" }]),
      entryOf("edit", [{ ...sessionFile("a.ts", "changed"), code: "a\nc" }])
    ]
    // Act
    const frame = getSessionFrame({ entries, step: 1, chosen: undefined })
    // Assert
    expect(frame).toMatchObject({
      editing: true,
      code: "a\nc\nb",
      startLine: 1,
      marks: { "2": "added", "3": "removed" }
    })
  })

  it("starts a few lines above the first marked line, unless a file was chosen", () => {
    // Arrange
    const code = ["1", "2", "3", "4", "5", "6", "7", "8"].join("\n")
    const entries = [
      entryOf("check", [{ ...sessionFile("a.ts", "flagged"), code, marks: { "7": "removed" as const } }])
    ]
    // Act
    const frames = [undefined, "a.ts"].map((chosen) => getSessionFrame({ entries, step: 0, chosen }))
    // Assert
    expect(frames.map((frame) => [frame?.startLine, frame?.code.split("\n")[0], frame?.editing])).toEqual([
      [4, "4", false],
      [1, "1", false]
    ])
  })

  it("shows a deleted file's lines as removed", () => {
    // Arrange
    const entries = [
      entryOf("user", [{ ...sessionFile("a.ts", "added"), code: "a" }]),
      entryOf("edit", [{ ...sessionFile("a.ts", "deleted"), code: "a" }])
    ]
    // Act
    const frame = getSessionFrame({ entries, step: 1, chosen: undefined })
    // Assert
    expect(frame?.marks).toEqual({ "1": "removed" })
  })
})

describe("getSessionReport", () => {
  it("reports a check, and keeps a failed one up while the agent answers it", () => {
    // Arrange
    const failed = entryOf("check", [], "src/a.ts:2  config/file-kind  Unknown file kind.\n1 finding(s)", false)
    const entries = [entryOf("user", []), failed, entryOf("agent", []), entryOf("check", [], "0 finding(s)")]
    // Act
    const reports = [0, 1, 2, 3].map((step) => getSessionReport({ entries, step }))
    // Assert
    expect(reports).toEqual([
      undefined,
      {
        clean: false,
        summary: "1 finding(s)",
        findings: [{ where: "a.ts:2", rule: "config/file-kind", message: "Unknown file kind." }]
      },
      {
        clean: false,
        summary: "1 finding(s)",
        findings: [{ where: "a.ts:2", rule: "config/file-kind", message: "Unknown file kind." }]
      },
      { clean: true, summary: "0 finding(s)", findings: [] }
    ])
  })
})

describe("getCheckReport", () => {
  it("splits each finding into where, rule and message", () => {
    // Arrange
    const entry = entryOf("check", [], "x/b.ts  pure-files/no-ambient  Take it  as a parameter.\n1 finding(s)", false)
    // Act
    const report = getCheckReport({ entry })
    // Assert
    expect(report.findings).toEqual([
      { where: "b.ts", rule: "pure-files/no-ambient", message: "Take it as a parameter." }
    ])
  })
})

describe("getSessionDelay", () => {
  it("lingers on failed checks and on the last step", () => {
    // Arrange
    const failed = entryOf("check", [], "", false)
    const user = entryOf("user", [])
    // Act
    const delays = [
      getSessionDelay({ entry: user, last: false }),
      getSessionDelay({ entry: failed, last: false }),
      getSessionDelay({ entry: user, last: true })
    ]
    // Assert
    expect(delays).toEqual([2200, 5600, 6200])
  })
})
