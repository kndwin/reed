import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs"
import { join } from "node:path"

export const registryDir = join(import.meta.dirname, "..", "..", "..", "registry")

export const scanRegistry = (): ReadonlyArray<string> =>
  readdirSync(registryDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted()

export interface AddResult {
  readonly id: string
  readonly path: string
  readonly status: "added" | "exists" | "unknown"
}

export const runAdd = (
  root: string,
  ids: ReadonlyArray<string>,
  options: { readonly to?: string; readonly force?: boolean } = {}
): ReadonlyArray<AddResult> => {
  const available = scanRegistry()
  return ids.map((id) => {
    const path = join(options.to ?? "", "+rule", id, `${id}.rule.ts`)
    if (!available.includes(id)) {
      return { id, path, status: "unknown" }
    }
    const target = join(root, path)
    if (existsSync(target) && options.force !== true) {
      return { id, path, status: "exists" }
    }
    mkdirSync(join(root, options.to ?? "", "+rule", id), { recursive: true })
    copyFileSync(join(registryDir, id, `${id}.rule.ts`), target)
    return { id, path, status: "added" }
  })
}
