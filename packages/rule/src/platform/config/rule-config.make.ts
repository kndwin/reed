export interface RuleConfigWorkspace {
  readonly roots: ReadonlyArray<string>
  readonly sourceDirs: ReadonlyArray<string>
  readonly ignore: ReadonlyArray<string>
}

export interface RuleConfigLayout {
  readonly src: ReadonlyArray<string>
  readonly features: { readonly isolated: boolean; readonly except: ReadonlyArray<string> }
  readonly naming: "kebab-case" | "any"
}

export interface RuleConfigFileKinds {
  readonly strict: boolean
  readonly entries: ReadonlyArray<string>
  readonly conflicts: "nested-wins" | "error"
}

export interface RuleConfigRules {
  readonly examples: "every-lint-flagged" | "any"
  readonly docs: boolean
}

export interface RuleConfig {
  readonly _tag: "RuleConfig"
  readonly workspace: RuleConfigWorkspace
  readonly layout: RuleConfigLayout
  readonly fileKinds: RuleConfigFileKinds
  readonly rules: RuleConfigRules
}

export interface Input {
  readonly workspace?: Partial<RuleConfigWorkspace>
  readonly layout?: {
    readonly src?: ReadonlyArray<string>
    readonly features?: { readonly isolated?: boolean; readonly except?: ReadonlyArray<string> }
    readonly naming?: "kebab-case" | "any"
  }
  readonly fileKinds?: Partial<RuleConfigFileKinds>
  readonly rules?: Partial<RuleConfigRules>
}

export const make = (input: Input = {}): RuleConfig => ({
  _tag: "RuleConfig",
  workspace: {
    roots: input.workspace?.roots ?? ["packages/*", "apps/*", "tools/*"],
    sourceDirs: input.workspace?.sourceDirs ?? ["src", "test"],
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
    examples: input.rules?.examples ?? "every-lint-flagged",
    docs: input.rules?.docs ?? true
  }
})
