import { describe, expect, it } from "@effect/vitest"
import { getDocsPages, getSlug, type DocsRule } from "./docs.pure.ts"

const makeRule = (id: string, scope: string, extra: Partial<DocsRule> = {}): DocsRule => ({
  id,
  scope,
  file: `${scope}/+reed/${id}/${id}.rule.ts`,
  description: { title: `The ${id} rule`, summary: "Use `Match`.", points: [], sections: [] },
  fileKinds: [],
  appliesTo: null,
  lints: [],
  examples: [],
  files: [],
  ...extra
})

const makeDescription = (title: string, category?: string) => ({
  title,
  summary: "s",
  points: [],
  sections: [],
  ...(category !== undefined && { category })
})

describe("getSlug", () => {
  it("uses the id, and the scope only when two rules share an id", () => {
    // Arrange
    const rules = [makeRule("a", ""), makeRule("b", ""), makeRule("b", "apps/web")]
    // Act
    const slugs = rules.map((rule) => getSlug({ rule, rules }))
    // Assert
    expect(slugs).toEqual(["a", "b", "apps-web-b"])
  })
})

describe("getDocsPages", () => {
  it("renders an index and one page per rule, with examples and their lints", () => {
    // Arrange
    const rule = makeRule("no-ternary", "", {
      lints: [{ id: "use-match", engine: "builtin", message: "No <ternaries>.", builtin: "no-ternary" }],
      examples: [
        { title: "a Match", file: "x.ts", code: "Match.value(a)", files: null, expected: null },
        { title: "a ternary", file: "x.ts", code: "a ? b : c", files: null, expected: "use-match" }
      ]
    })
    // Act
    const pages = getDocsPages({ name: "acme", rules: [rule], live: false })
    // Assert
    expect(pages.map((p) => p.path)).toEqual(["index.html", "no-ternary.html"])
    expect(pages[0]?.html).toContain(`href="./no-ternary.html"`)
    expect(pages[1]?.html).toContain("Use <code>Match</code>.")
    expect(pages[1]?.html).toContain("✓ Follows the rule")
    expect(pages[1]?.html).toContain("<code>no-ternary/use-match</code>")
    expect(pages[1]?.html).toContain("No &lt;ternaries&gt;.")
    expect(pages[1]?.html).not.toContain("EventSource")
  })

  it("groups rules by category, falling back to their +reed folder", () => {
    // Arrange
    const rules = [
      makeRule("b", "", { description: makeDescription("Beta", "Client") }),
      makeRule("a", "", { description: makeDescription("Alpha", "Client") }),
      makeRule("c", "apps/web", { description: makeDescription("Gamma") })
    ]
    // Act
    const index = getDocsPages({ name: "acme", rules, live: false })[0]?.html ?? ""
    // Assert
    expect(index.indexOf("<h2>Client</h2>")).toBeLessThan(index.indexOf("<h2>apps/web/+reed</h2>"))
    expect(index.indexOf("Alpha")).toBeLessThan(index.indexOf("Beta"))
  })

  it("adds the reload script when served live", () => {
    // Arrange
    const rules = [makeRule("a", "")]
    // Act
    const pages = getDocsPages({ name: "acme", rules, live: true })
    // Assert
    expect(pages.every((p) => p.html.includes("EventSource"))).toBe(true)
  })
})
