import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import * as RuleFileKind from "@kndwin/reed/RuleFileKind"
import * as RuleLint from "@kndwin/reed/RuleLint"
import { describe, expect, it } from "@effect/vitest"
import { getCatalogPage, getOrigin, getRepoPath, getRulePage, getRules, getSourceFiles } from "./catalog.pure.ts"

const lint = RuleLint.make({ id: "use-match", message: "No ternaries.", builtin: "no-ternary" })

const rule = Rule.make({
  id: "no-ternary",
  description: RuleDescription.make({
    title: "No ternaries",
    category: "Code style",
    summary: "Branch with `Match`.",
    points: ["Types may use conditionals."],
    examples: [
      RuleExample.make({ code: "const a = 1" }),
      RuleExample.make({ code: "const a = b ? 1 : 2", flags: lint })
    ]
  }),
  fileKinds: [RuleFileKind.make({ suffix: ".pure.ts", pure: true, tested: "colocated" })],
  linting: [lint]
})

const makeRule = (id: string, title: string, category?: string) =>
  Rule.make({
    id,
    description: RuleDescription.make({ title, summary: "s", ...(category !== undefined && { category }) })
  })

describe("getRepoPath", () => {
  it("resolves a glob key against the importing file's folder, or the Vite root", () => {
    // Arrange
    const location = { base: "apps/docs/src/feature/catalog", root: "apps/docs" }

    // Act
    const paths = [
      getRepoPath({ path: "../../../../../+reed/x/x.rule.ts", ...location }),
      getRepoPath({ path: "../../../+reed/weft-files/weft-files.rule.ts", ...location }),
      getRepoPath({ path: "/+reed/weft-files/weft-files.rule.ts", ...location })
    ]

    // Assert
    expect(paths).toEqual([
      "+reed/x/x.rule.ts",
      "apps/docs/+reed/weft-files/weft-files.rule.ts",
      "apps/docs/+reed/weft-files/weft-files.rule.ts"
    ])
  })
})

describe("getOrigin", () => {
  it("tells registry, repo and app rules apart", () => {
    // Arrange
    const paths = [
      "packages/reed/registry/no-ternary/no-ternary.rule.ts",
      "+reed/client-files/client-files.rule.ts",
      "apps/docs/+reed/weft-files/weft-files.rule.ts"
    ]

    // Act
    const origins = paths.map((path) => getOrigin({ path }))

    // Assert
    expect(origins).toEqual([
      { folder: "packages/reed/registry/no-ternary", group: "Registry", addable: true },
      { folder: "+reed/client-files", group: "This repo", addable: false },
      { folder: "apps/docs/+reed/weft-files", group: "apps/docs", addable: false }
    ])
  })
})

describe("getRules", () => {
  it("keeps the registry copy of a rule that was also added to the repo", () => {
    // Arrange
    const modules = {
      "+reed/no-ternary/no-ternary.rule.ts": { NoTernaryRule: rule },
      "packages/reed/registry/no-ternary/no-ternary.rule.ts": { NoTernaryRule: rule, other: 1 }
    }

    // Act
    const rules = getRules({ modules })

    // Assert
    expect(rules.map((entry) => entry.origin.group)).toEqual(["Registry"])
  })
})

describe("getRules by category", () => {
  it("orders rules by category, then title, with uncategorised rules last", () => {
    // Arrange
    const modules = {
      "+reed/a/a.rule.ts": { rule: makeRule("a", "Zeta", "Server · Effect") },
      "+reed/b/b.rule.ts": { rule: makeRule("b", "Alpha") },
      "+reed/c/c.rule.ts": { rule: makeRule("c", "Mid", "Code style") },
      "+reed/d/d.rule.ts": { rule: makeRule("d", "Beta", "Server · Effect") }
    }

    // Act
    const rules = getRules({ modules })

    // Assert
    expect(rules.map((entry) => entry.rule.id)).toEqual(["c", "d", "a", "b"])
  })
})

describe("getSourceFiles", () => {
  it("lists a rule folder's files with the rule first, then kinds, then lints", () => {
    // Arrange
    const sources = {
      "+reed/x/a.rule-lint.ts": "lint",
      "+reed/x/b.rule-file-kind.ts": "kind",
      "+reed/x/x.rule.ts": "rule",
      "+reed/y/y.rule.ts": "other"
    }

    // Act
    const files = getSourceFiles({ sources, folder: "+reed/x" })

    // Assert
    expect(files.map((file) => file.code)).toEqual(["rule", "kind", "lint"])
  })
})

describe("getRulePage", () => {
  it("builds a page from the rule itself", () => {
    // Arrange
    const origin = getOrigin({ path: "packages/reed/registry/no-ternary/no-ternary.rule.ts" })

    // Act
    const page = getRulePage({ rule, origin, files: [] })

    // Assert
    expect(page.title).toBe("No ternaries")
    expect(page.section).toBe("Code style")
    expect(page.sections.map((section) => section.heading)).toEqual([
      "File kinds",
      "Lints",
      "Examples",
      "Add it",
      "Source"
    ])
    expect(page.sections[2]?.blocks[0]).toEqual({
      _tag: "Examples",
      examples: [
        { title: "follows the rule", code: "const a = 1" },
        { title: "flagged", code: "const a = b ? 1 : 2", flags: "use-match" }
      ]
    })
  })
})

describe("getCatalogPage", () => {
  it("lists every rule with where it comes from and whether reed add copies it", () => {
    // Arrange
    const origin = getOrigin({ path: "packages/reed/registry/no-ternary/no-ternary.rule.ts" })

    // Act
    const page = getCatalogPage({ rules: [{ rule, origin }] })

    // Assert
    expect(page.intro[0]).toEqual({
      _tag: "Table",
      head: ["rule", "says", "group", "from", "reed add"],
      rows: [["`no-ternary`", "No ternaries", "Code style", "Registry", "yes"]]
    })
  })
})
