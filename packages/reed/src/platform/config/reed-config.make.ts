import type {
  ReedConfigFileKindsSchema,
  ReedConfigInputSchema,
  ReedConfigLayoutSchema,
  ReedConfigRulesSchema,
  ReedConfigSchema,
  ReedConfigWorkspaceSchema
} from "./reed-config.schema.ts"

export type ReedConfigWorkspace = typeof ReedConfigWorkspaceSchema.Type

export type ReedConfigLayout = typeof ReedConfigLayoutSchema.Type

export type ReedConfigFileKinds = typeof ReedConfigFileKindsSchema.Type

export type ReedConfigRules = typeof ReedConfigRulesSchema.Type

export type ReedConfig = typeof ReedConfigSchema.Type

export type Input = typeof ReedConfigInputSchema.Type

export const make = (input: Input = {}): ReedConfig => ({
  _tag: "ReedConfig",
  workspace: {
    roots: input.workspace?.roots ?? ["packages/*", "apps/*", "tools/*"],
    sourceDirs: input.workspace?.sourceDirs ?? ["src", "test"],
    include: input.workspace?.include ?? [],
    ignore: input.workspace?.ignore ?? []
  },
  layout: {
    src: input.layout?.src ?? ["main.ts", "main.tsx", "feature/<name>/**", "platform/<name>/**"],
    features: {
      isolated: input.layout?.features?.isolated ?? true,
      except: input.layout?.features?.except ?? []
    },
    naming: input.layout?.naming ?? "kebab-case"
  },
  fileKinds: {
    strict: input.fileKinds?.strict ?? true,
    entries: input.fileKinds?.entries ?? ["main.ts", "main.tsx"],
    conflicts: input.fileKinds?.conflicts ?? "nested-wins"
  },
  rules: {
    examples: input.rules?.examples ?? "every-lint-flagged"
  }
})
