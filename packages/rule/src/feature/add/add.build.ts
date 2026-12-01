import { Console, Data, Effect, FileSystem, Path } from "effect"

export class UnknownRuleError extends Data.TaggedError("UnknownRuleError")<{
  readonly ids: ReadonlyArray<string>
  readonly available: ReadonlyArray<string>
}> {
  override get message() {
    return `rule: no rule named ${this.ids.join(", ")} in the registry. Available: ${this.available.join(", ")}`
  }
}

export interface AddOptions {
  readonly root: string
  readonly ids: ReadonlyArray<string>
  readonly to: string
  readonly force: boolean
}

export const loadRegistryDir = Effect.fn("rule/add/loadRegistryDir")(function* () {
  const path = yield* Path.Path
  return path.join(import.meta.dirname, "..", "..", "..", "registry")
})

export const scanRegistry = Effect.fn("rule/add/scanRegistry")(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const dir = yield* loadRegistryDir()
  const entries = yield* fs.readDirectory(dir)
  const ids = yield* Effect.filter(entries, (entry) => fs.exists(path.join(dir, entry, `${entry}.rule.ts`)))
  return ids.toSorted()
})

export const runAdd = Effect.fn("rule/add/runAdd")(function* (options: AddOptions) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const available = yield* scanRegistry()
  if (options.ids.length === 0) {
    yield* Console.log(available.join("\n"))
    return []
  }
  const unknown = options.ids.filter((id) => !available.includes(id))
  if (unknown.length > 0) {
    return yield* new UnknownRuleError({ ids: unknown, available })
  }
  const registry = yield* loadRegistryDir()
  const added: Array<string> = []
  for (const id of options.ids) {
    const target = path.join(options.root, options.to, "+rule", id)
    const shown = path.relative(options.root, target)
    if ((yield* fs.exists(target)) && !options.force) {
      yield* Console.log(`exists   ${shown} (pass --force to replace it)`)
      continue
    }
    yield* fs.remove(target, { recursive: true, force: true })
    yield* fs.makeDirectory(target, { recursive: true })
    for (const file of (yield* fs.readDirectory(path.join(registry, id))).toSorted()) {
      yield* fs.copyFile(path.join(registry, id, file), path.join(target, file))
    }
    yield* Console.log(`added    ${shown}`)
    added.push(shown)
  }
  return added
})
