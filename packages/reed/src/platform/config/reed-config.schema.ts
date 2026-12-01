import { Schema } from "effect"

const Strings = Schema.Array(Schema.String)

export const ReedConfigWorkspaceSchema = Schema.Struct({
  roots: Strings,
  sourceDirs: Strings,
  include: Strings,
  ignore: Strings
})

export const ReedConfigNamingSchema = Schema.Literals(["kebab-case", "any"])

export const ReedConfigLayoutSchema = Schema.Struct({
  src: Strings,
  features: Schema.Struct({ isolated: Schema.Boolean, except: Strings }),
  naming: ReedConfigNamingSchema
})

export const ReedConfigFileKindsSchema = Schema.Struct({
  strict: Schema.Boolean,
  entries: Strings,
  conflicts: Schema.Literals(["nested-wins", "error"])
})

export const ReedConfigRulesSchema = Schema.Struct({
  examples: Schema.Literals(["every-lint-flagged", "any"])
})

export const ReedConfigSchema = Schema.Struct({
  _tag: Schema.Literal("ReedConfig"),
  workspace: ReedConfigWorkspaceSchema,
  layout: ReedConfigLayoutSchema,
  fileKinds: ReedConfigFileKindsSchema,
  rules: ReedConfigRulesSchema
})

export const ReedConfigInputSchema = Schema.Struct({
  workspace: Schema.optionalKey(
    Schema.Struct({
      roots: Schema.optionalKey(Strings),
      sourceDirs: Schema.optionalKey(Strings),
      include: Schema.optionalKey(Strings),
      ignore: Schema.optionalKey(Strings)
    })
  ),
  layout: Schema.optionalKey(
    Schema.Struct({
      src: Schema.optionalKey(Strings),
      features: Schema.optionalKey(
        Schema.Struct({ isolated: Schema.optionalKey(Schema.Boolean), except: Schema.optionalKey(Strings) })
      ),
      naming: Schema.optionalKey(ReedConfigNamingSchema)
    })
  ),
  fileKinds: Schema.optionalKey(
    Schema.Struct({
      strict: Schema.optionalKey(Schema.Boolean),
      entries: Schema.optionalKey(Strings),
      conflicts: Schema.optionalKey(ReedConfigFileKindsSchema.fields.conflicts)
    })
  ),
  rules: Schema.optionalKey(Schema.Struct({ examples: Schema.optionalKey(ReedConfigRulesSchema.fields.examples) }))
})
