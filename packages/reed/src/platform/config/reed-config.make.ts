export interface ReedConfigWorkspace {
  readonly roots: ReadonlyArray<string>
  readonly sourceDirs: ReadonlyArray<string>
  readonly include: ReadonlyArray<string>
  readonly ignore: ReadonlyArray<string>
}

export interface ReedConfigLayout {
  readonly src: ReadonlyArray<string>
  readonly features: { readonly isolated: boolean; readonly except: ReadonlyArray<string> }
  readonly naming: "kebab-case" | "any"
}

export interface ReedConfigFileKinds {
  readonly strict: boolean
  readonly entries: ReadonlyArray<string>
  readonly conflicts: "nested-wins" | "error"
}

export interface ReedConfigRules {
  readonly examples: "every-lint-flagged" | "any"
}

export interface ReedConfig {
  readonly _tag: "ReedConfig"
  readonly workspace: ReedConfigWorkspace
  readonly layout: ReedConfigLayout
  readonly fileKinds: ReedConfigFileKinds
  readonly rules: ReedConfigRules
}

export interface Input {
  readonly workspace?: Partial<ReedConfigWorkspace>
  readonly layout?: {
    readonly src?: ReadonlyArray<string>
    readonly features?: { readonly isolated?: boolean; readonly except?: ReadonlyArray<string> }
    readonly naming?: "kebab-case" | "any"
  }
  readonly fileKinds?: Partial<ReedConfigFileKinds>
  readonly rules?: Partial<ReedConfigRules>
}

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
