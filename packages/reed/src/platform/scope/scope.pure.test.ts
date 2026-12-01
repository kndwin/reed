import { describe, expect, it } from "@effect/vitest"
import * as ReedConfig from "../config/reed-config.make.ts"
import * as Rule from "../rule/rule.make.ts"
import * as RuleDescription from "../rule/rule-description.make.ts"
import * as RuleFileKind from "../rule/rule-file-kind.make.ts"
import * as RuleSet from "./scope.make.ts"
import { getKind, getKindStem, getLine, getRulesForFile, getSourceLocation } from "./scope.pure.ts"

const description = RuleDescription.make({ title: "t", summary: "s" })
const rootComponent = RuleFileKind.make({ suffix: ".component.ts" })
const appComponent = RuleFileKind.make({ suffix: ".component.ts", pure: true })
const rootRule = Rule.make({ id: "root", description, fileKinds: [rootComponent], appliesTo: [rootComponent] })
const appRule = Rule.make({ id: "app", description, fileKinds: [appComponent] })
const config = ReedConfig.make({ workspace: { roots: ["packages/*", "apps/*"] } })
const ruleSet = RuleSet.make({
  root: "/repo",
  config,
  rules: [
    { rule: appRule, file: "apps/+reed/app/app.rule.ts", scope: "apps" },
    { rule: rootRule, file: "+reed/root/root.rule.ts", scope: "" }
  ]
})

describe("getSourceLocation", () => {
  it("finds the workspace root and source dir of a governed file", () => {
    // Arrange
    const files = ["packages/a/src/feature/x/x.ts", "packages/a/bin/x.ts", "tools/a/src/x.ts", "packages/a/src/x.md"]
    // Act
    const locations = files.map((file) => getSourceLocation({ config, file }))
    // Assert
    expect(locations).toEqual([
      { root: "packages/a", sourceDir: "src", within: "feature/x/x.ts" },
      undefined,
      undefined,
      undefined
    ])
  })
})

describe("getKind", () => {
  it("lets the nested rule's kind win when two declare the same suffix", () => {
    // Arrange
    const files = ["packages/a/src/x.component.ts", "apps/web/src/x.component.ts"]
    // Act
    const kinds = files.map((file) => getKind({ ruleSet, file }))
    // Assert
    expect(kinds).toEqual([rootComponent, appComponent])
  })
})

describe("getRulesForFile", () => {
  it("applies a rule only in its scope and to the kinds it lists", () => {
    // Arrange
    const files = ["packages/a/src/x.component.ts", "apps/web/src/x.component.ts", "apps/web/src/x.ts"]
    // Act
    const ids = files.map((file) => getRulesForFile({ ruleSet, file }).map((loaded) => loaded.rule.id))
    // Assert
    expect(ids).toEqual([["root"], ["app"], []])
  })
})

describe("getLine", () => {
  it("counts lines up to an offset", () => {
    // Arrange
    const text = "a\nbb\nccc"
    // Act
    const line = getLine({ text, offset: 5 })
    // Assert
    expect(line).toBe(3)
  })
})

describe("getKindStem", () => {
  it("names a kind's file after its suffix or name", () => {
    // Arrange
    const kinds = [
      RuleFileKind.make({ suffix: ".pure.map.ts" }),
      RuleFileKind.make({ suffix: ".http-api.ts" }),
      RuleFileKind.make({ name: "main.ts" })
    ]
    // Act
    const stems = kinds.map((kind) => getKindStem({ kind }))
    // Assert
    expect(stems).toEqual(["pure-map", "http-api", "main"])
  })
})
