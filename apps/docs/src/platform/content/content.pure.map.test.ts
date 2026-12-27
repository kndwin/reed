import { describe, expect, it } from "@effect/vitest"
import { mapBlockToMarkdown, mapPageToMarkdown } from "./content.pure.map.ts"

describe("mapBlockToMarkdown", () => {
  it("fences code with its language and title, and longer than any fence inside it", () => {
    // Arrange
    const block = { _tag: "Code" as const, title: "run.sh", code: "echo ```", language: "shell" as const }

    // Act
    const markdown = mapBlockToMarkdown({ block })

    // Assert
    expect(markdown).toBe('````bash title="run.sh"\necho ```\n````')
  })

  it("marks each example as passing or flagged by its lint", () => {
    // Arrange
    const block = {
      _tag: "Examples" as const,
      examples: [
        { title: "a Match", code: "Match.value(a)" },
        { title: "a ternary", code: "a ? b : c", flags: "use-match" }
      ]
    }

    // Act
    const markdown = mapBlockToMarkdown({ block })

    // Assert
    expect(markdown).toBe(
      "### ✓ passes: a Match\n\n```ts\nMatch.value(a)\n```\n\n### ✗ flagged by `use-match`: a ternary\n\n```ts\na ? b : c\n```"
    )
  })
})

describe("mapPageToMarkdown", () => {
  it("writes the title, the lead, the intro and each section under its heading", () => {
    // Arrange
    const page = {
      id: "cli",
      area: "Reference" as const,
      section: "Tooling",
      title: "CLI",
      lead: "Run the rules.",
      intro: [{ _tag: "Text" as const, text: "Three commands." }],
      sections: [
        {
          heading: "check",
          blocks: [{ _tag: "List" as const, items: ["fast", "local"] }],
          link: { label: "See Plan", href: "https://plan.kndwin.dev" }
        }
      ]
    }

    // Act
    const markdown = mapPageToMarkdown({ page })

    // Assert
    expect(markdown).toBe(
      "# CLI\n\nRun the rules.\n\nThree commands.\n\n## check\n\n- fast\n- local\n\n[See Plan](https://plan.kndwin.dev)\n"
    )
  })
})
