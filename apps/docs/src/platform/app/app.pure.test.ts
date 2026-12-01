import { describe, expect, it } from "@effect/vitest"
import type { Page } from "../content/content.schema.ts"
import { getMode, getOtherMode, getPageRoute } from "./app.pure.ts"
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
