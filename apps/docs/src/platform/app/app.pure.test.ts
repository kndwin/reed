import { describe, expect, it } from "vitest"
import { pages } from "./app.constant.ts"
import { getLlmsIndex, getMarkdownFiles, getMarkdownPath, getPageMarkdown, getPageRoute } from "./app.pure.ts"
import { AppRoute } from "./app.route.ts"

describe("getPageRoute", () => {
  it("links the introduction to the home page, and every other page under its area", () => {
    // Arrange
    const ids = ["introduction", "get-started", "all", "cli"]

    // Act
    const hrefs = ids.map((id) =>
      AppRoute.print(getPageRoute({ page: pages.find((page) => page.id === id)!, mode: "dark" }))
    )

    // Assert
    expect(hrefs).toEqual([
      "/?mode=dark",
      "/guide/get-started?mode=dark",
      "/rules/all?mode=dark",
      "/reference/cli?mode=dark"
    ])
  })
})

describe("getMarkdownPath", () => {
  it("adds .md to the page's address, and calls the home page index.md", () => {
    // Arrange
    const all = pages.slice(0, 2)

    // Act
    const paths = all.map((page) => getMarkdownPath({ page }))

    // Assert
    expect(paths).toEqual(["/index.md", `/guide/${all[1]!.id}.md`])
  })
})

describe("getPageMarkdown", () => {
  it("writes the page's Markdown, and nothing for the 404", () => {
    // Arrange
    const routes = [
      AppRoute.Reference({ params: { id: "cli" }, search: { mode: "light" } }),
      AppRoute.NotFound({ params: { "*": "x" }, search: { mode: "light" } })
    ]

    // Act
    const markdown = routes.map((route) => getPageMarkdown({ route }))

    // Assert
    expect(markdown[0]?.startsWith("# CLI\n\n")).toBe(true)
    expect(markdown[1]).toBeUndefined()
  })
})

describe("getLlmsIndex", () => {
  it("lists each page under its area and section, linking to its Markdown", () => {
    // Arrange
    const all = pages

    // Act
    const index = getLlmsIndex({ all })

    // Assert
    expect(index.startsWith("# Reed\n\n> ")).toBe(true)
    expect(index).toContain("## Guide · Start\n- [Introduction](https://reed.kndwin.dev/index.md): ")
  })
})

describe("getMarkdownFiles", () => {
  it("writes llms.txt, llms-full.txt and one file per page", () => {
    // Arrange
    const all = pages

    // Act
    const paths = getMarkdownFiles({ all }).map((file) => file.path)

    // Assert
    expect(paths.slice(0, 3)).toEqual(["/llms.txt", "/llms-full.txt", "/index.md"])
    expect(paths).toHaveLength(pages.length + 2)
  })
})
