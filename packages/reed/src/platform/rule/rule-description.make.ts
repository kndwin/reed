import { Schema } from "effect"
import type { RuleDescriptionInputSchema, RuleDescriptionSchema } from "./rule-description.schema.ts"
import { RuleTextSchema } from "./rule-description.schema.ts"

export type RuleDescription = typeof RuleDescriptionSchema.Type

export type Input = typeof RuleDescriptionInputSchema.Type

const decode = Schema.decodeUnknownSync(RuleTextSchema)

export const make = (input: Input): RuleDescription => ({
  _tag: "RuleDescription",
  text: decode({
    title: input.title,
    summary: input.summary,
    ...(input.category !== undefined && { category: input.category }),
    points: input.points ?? [],
    ...(input.table !== undefined && { table: input.table }),
    sections: input.sections ?? []
  }),
  examples: input.examples ?? []
})
