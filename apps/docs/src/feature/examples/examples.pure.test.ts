import { describe, expect, it } from "@effect/vitest"
import { getExampleKind, getWorkspaceFiles } from "./examples.pure.ts"

describe("getExampleKind", () => {
  it("names a file's kind from its suffix", () => {
    // Arrange
    const paths = [
      "reed.config.ts",
      "apps/web/src/main.ts",
      "+reed/repo-files/repo-files.rule.ts",
      "+reed/repo-files/repo.rule-file-kind.ts",
      "+reed/repo-files/db-in-repos.rule-lint.ts",
      "src/feature/a/a.pure.test.ts",
      "src/feature/a/a-api.make.ts",
      "src/application/place-order/place-order.use-case.ts"
    ]
    // Act
    const kinds = paths.map((path) => getExampleKind({ path }))
    // Assert
    expect(kinds).toEqual(["config", "entry", "rule", "kind", "lint", "test", "make", "use-case"])
  })
})

describe("getWorkspaceFiles", () => {
  it("lists one workspace's files relative to it, with their kinds and notes", () => {
    // Arrange
    const sources = {
      "../../examples/ddd/reed.config.ts": "config",
      "../../examples/ddd/apps/web/src/main.ts": "skipped",
      "../../examples/other/reed.config.ts": "other"
    }
    // Act
    const files = getWorkspaceFiles({
      sources,
      notes: { "reed.config.ts": "the layout" },
      workspace: "ddd",
      skip: ["apps/web/"]
    })
    // Assert
    expect(files).toEqual([
      { path: "reed.config.ts", code: "config", language: "ts", kind: "config", note: "the layout" }
    ])
  })
})
