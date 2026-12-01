import { describe, expect, it } from "vitest"
import * as RuleConfig from "../config/rule-config.make.ts"
import * as RuleFileKind from "../rule/rule-file-kind.make.ts"
import * as Rule from "../rule/rule.make.ts"
import * as RuleDescription from "../rule/rule-description.make.ts"
import { isIgnored, isInScope, isKindMatch, isRuleForKind } from "./scope.pure.predicate.ts"

describe("isInScope", () => {
  it("puts every file in the root scope, and only nested files in a nested scope", () => {
    // Arrange
    const files = ["packages/a/src/x.ts", "apps/web/src/x.ts"]
    // Act
    const root = files.map((file) => isInScope({ scope: "", file }))
    const apps = files.map((file) => isInScope({ scope: "apps", file }))
    // Assert
    expect(root).toEqual([true, true])
    expect(apps).toEqual([false, true])
  })
})

describe("isKindMatch", () => {
  it("matches a suffix only when something comes before it", () => {
    // Arrange
    const kind = RuleFileKind.make({ suffix: ".pure.ts" })
    // Act
    const matches = ["a/cart.pure.ts", "a/.pure.ts", "a/cart.ts"].map((file) => isKindMatch({ kind, file }))
    // Assert
    expect(matches).toEqual([true, false, false])
  })

  it("matches a named kind by its exact file name", () => {
    // Arrange
    const kind = RuleFileKind.make({ name: "main.ts" })
    // Act
    const matches = ["a/src/main.ts", "a/src/main.test.ts"].map((file) => isKindMatch({ kind, file }))
    // Assert
    expect(matches).toEqual([true, false])
  })
})

describe("isIgnored", () => {
  it("ignores files matching the configured globs", () => {
    // Arrange
    const config = RuleConfig.make({ workspace: { ignore: ["**/*.generated.ts"] } })
    // Act
    const ignored = ["a/src/q.generated.ts", "a/src/q.ts"].map((file) => isIgnored({ config, file }))
    // Assert
    expect(ignored).toEqual([true, false])
  })
})

describe("isRuleForKind", () => {
  it("applies a rule without lints only to the kinds it declares", () => {
    // Arrange
    const kind = RuleFileKind.make({ suffix: ".shape.ts" })
    const other = RuleFileKind.make({ suffix: ".table.ts" })
    const rule = Rule.make({
      id: "shape-files",
      description: RuleDescription.make({ title: "t", summary: "s" }),
      fileKinds: [kind]
    })
    const loaded = { rule, file: "+rule/shape-files/shape-files.rule.ts", scope: "" }
    // Act
    const applies = [kind, other, undefined].map((k) => isRuleForKind({ loaded, kind: k }))
    // Assert
    expect(applies).toEqual([true, false, false])
  })
})
