import type { ExplorerFile } from "../../platform/content/content.schema.ts"
import type { ExamplePathInputSchema, WorkspaceFilesInputSchema } from "./examples.schema.ts"

export const getExampleKind = ({ path }: typeof ExamplePathInputSchema.Type): string => {
  const name = path.split("/").at(-1) ?? path
  return (
    (name === "reed.config.ts" && "config") ||
    (name === "main.ts" && "entry") ||
    (name.endsWith(".rule.ts") && "rule") ||
    (name.endsWith(".rule-file-kind.ts") && "kind") ||
    (name.endsWith(".rule-lint.ts") && "lint") ||
    (name.endsWith(".test.ts") && "test") ||
    name.split(".").at(-2) ||
    ""
  )
}

export const getWorkspaceFiles = ({
  sources,
  notes,
  workspace,
  skip
}: typeof WorkspaceFilesInputSchema.Type): ReadonlyArray<ExplorerFile> =>
  Object.entries(sources)
    .filter(([key]) => key.includes(`examples/${workspace}/`))
    .map(([key, code]) => ({
      path: key.slice(key.indexOf(`examples/${workspace}/`) + `examples/${workspace}/`.length),
      code
    }))
    .filter((file) => !skip.some((prefix) => file.path.startsWith(prefix)))
    .map((file) => {
      const note = notes[file.path]
      return {
        path: file.path,
        code: file.code,
        language: "ts" as const,
        kind: getExampleKind({ path: file.path }),
        ...(note !== undefined && { note })
      }
    })
