import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"
import * as RuleLint from "@kndwin/rule/RuleLint"
import { describe, expect, it } from "vitest"
import { getOrigin, getRulePage, getRules, getSourceFiles } from "./catalog.pure.ts"

const lint = RuleLint.make({ id: "use-match", message: "No ternaries.", builtin: "no-ternary" })

const rule = Rule.make({
  id: "no-ternary",
  description: RuleDescription.make({
    title: "No ternaries",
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

describe("getOrigin", () => {
  it("tells registry, repo and app rules apart", () => {
    // Arrange
    const paths = [
      "../../packages/rule/registry/no-ternary/no-ternary.rule.ts",
      "../../+rule/client-files/client-files.rule.ts",
      "../../apps/docs/+rule/weft-files/weft-files.rule.ts"
    ]

    // Act
    const origins = paths.map((path) => getOrigin({ path }))

    // Assert
    expect(origins).toEqual([
      { folder: "packages/rule/registry/no-ternary", group: "Registry", addable: true },
      { folder: "+rule/client-files", group: "This repo", addable: false },
      { folder: "apps/docs/+rule/weft-files", group: "apps/docs", addable: false }
    ])
  })
})

describe("getRules", () => {
  it("keeps the registry copy of a rule that was also added to the repo", () => {
    // Arrange
    const modules = {
      "../../+rule/no-ternary/no-ternary.rule.ts": { NoTernaryRule: rule },
      "../../packages/rule/registry/no-ternary/no-ternary.rule.ts": { NoTernaryRule: rule, other: 1 }
    }

    // Act
    const rules = getRules({ modules })

    // Assert
    expect(rules.map((entry) => entry.origin.group)).toEqual(["Registry"])
  })
})

describe("getSourceFiles", () => {
  it("lists a rule folder's files with the rule first, then kinds, then lints", () => {
    // Arrange
    const sources = {
      "../../+rule/x/a.rule-lint.ts": "lint",
      "../../+rule/x/b.rule-file-kind.ts": "kind",
      "../../+rule/x/x.rule.ts": "rule",
      "../../+rule/y/y.rule.ts": "other"
    }

    // Act
    const files = getSourceFiles({ sources, folder: "+rule/x" })

    // Assert
    expect(files.map((file) => file.code)).toEqual(["rule", "kind", "lint"])
  })
})

describe("getRulePage", () => {
  it("builds a page from the rule itself", () => {
    // Arrange
    const origin = getOrigin({ path: "../../packages/rule/registry/no-ternary/no-ternary.rule.ts" })

    // Act
    const page = getRulePage({ rule, origin, files: [] })

    // Assert
    expect(page.title).toBe("No ternaries")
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
