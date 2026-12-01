import { describe, expect, it } from "@effect/vitest"
import type { Page } from "../content/content.schema.ts"
import {
  getLlmsIndex,
  getMarkdownFiles,
  getMarkdownPath,
  getMode,
  getOtherMode,
  getPageMarkdown,
  getPageRoute,
  getPageTitle,
  getShellFiles
} from "./app.pure.ts"
import { AppRoute } from "./app.route.ts"

const makePage = (id: string, area: Page["area"], section: string, title: string): Page => ({
  id,
  area,
  section,
  title,
  lead: `About ${title}.`,
  intro: [],
  sections: []
})

const introduction = makePage("introduction", "Guide", "Start", "Introduction")
const getStarted = makePage("get-started", "Guide", "Start", "Get started")
const allRules = makePage("all", "Rules", "Overview", "All rules")
const cli = makePage("cli", "Reference", "Tooling", "CLI")
const pages = [introduction, getStarted, allRules, cli]

describe("getPageRoute", () => {
  it("links the introduction to the home page, and every other page under its area", () => {
    // Arrange
    const ids = ["introduction", "get-started", "all", "cli"]

    // Act
    const hrefs = ids.map((id) =>
      AppRoute.print(getPageRoute({ page: pages.find((page) => page.id === id)!, search: { mode: "dark" } }))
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
      AppRoute.Reference({ params: { id: "cli" }, search: {} }),
      AppRoute.NotFound({ params: { "*": "x" }, search: {} })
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

describe("getMode", () => {
  it("follows the system until a mode is chosen", () => {
    // Arrange
    const inputs = [
      { chosen: undefined, system: "dark" as const },
      { chosen: "light" as const, system: "dark" as const }
    ]

    // Act
    const modes = inputs.map((input) => getMode(input))

    // Assert
    expect(modes).toEqual(["dark", "light"])
  })
})

describe("getOtherMode", () => {
  it("swaps light and dark", () => {
    // Arrange
    const modes = ["light", "dark"] as const

    // Act
    const others = modes.map((mode) => getOtherMode({ mode }))

    // Assert
    expect(others).toEqual(["dark", "light"])
  })
})

describe("getPageTitle", () => {
  it("names the site on the home page, and the page elsewhere", () => {
    // Arrange
    const all = [introduction, cli]

    // Act
    const titles = all.map((page) => getPageTitle({ page }))

    // Assert
    expect(titles).toEqual(["reed · conventions as code", "CLI · reed"])
  })
})

describe("getShellFiles", () => {
  it("writes a sitemap, and a shell per page with its own title, description and canonical address", () => {
    // Arrange
    const page = cli
    const shell =
      '<title>reed · conventions as code</title><meta name="description" content="Conventions as code: +reed/ folders whose rules lint and test themselves, and run through oxlint, ast-grep, Vitest and a dev-server explorer." /><meta property="og:title" content="reed · conventions as code" />'

    // Act
    const files = getShellFiles({ all: [introduction, page], shell })

    // Assert
    expect(files.map((file) => file.path)).toEqual([
      "/sitemap.xml",
      "/404.html",
      "/_redirects",
      "/index.html",
      "/reference/cli.html"
    ])
    expect(files[0]?.content).toContain("<loc>https://reed.kndwin.dev/reference/cli</loc>")
    expect(files[4]?.content).toContain(
      '<title>CLI · reed</title>\n    <link rel="canonical" href="https://reed.kndwin.dev/reference/cli" />'
    )
    expect(files[4]?.content).toContain('<meta property="og:title" content="CLI · reed" />')
    expect(files[4]?.content).not.toContain("Conventions as code")
  })

  it("writes a 404 page that search engines skip, and a 301 for each old address", () => {
    // Arrange
    const shell =
      '<title>reed · conventions as code</title><meta name="description" content="Conventions as code: +reed/ folders whose rules lint and test themselves, and run through oxlint, ast-grep, Vitest and a dev-server explorer." /><meta property="og:title" content="reed · conventions as code" />'

    // Act
    const files = getShellFiles({ all: [introduction], shell })

    // Assert
    expect(files[1]?.content).toContain('<title>Not found · reed</title>\n    <meta name="robots" content="noindex" />')
    expect(files[1]?.content).toContain(`content="There's no page at this address."`)
    expect(files[2]?.content).toBe("/guide/overview / 301\n/guide/introduction / 301\n")
  })
})
