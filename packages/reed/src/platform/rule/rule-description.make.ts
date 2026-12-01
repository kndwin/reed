import { Schema } from "effect"
import type { RuleExample } from "./rule-example.make.ts"
import { RuleDescriptionSchema } from "./rule-description.schema.ts"

export interface RuleDescription {
  readonly _tag: "RuleDescription"
  readonly text: typeof RuleDescriptionSchema.Type
  readonly examples: ReadonlyArray<RuleExample>
}

export interface Input {
  readonly title: string
  readonly summary: string
  readonly category?: string
  readonly points?: ReadonlyArray<string>
  readonly table?: typeof RuleDescriptionSchema.Type.table
  readonly sections?: ReadonlyArray<{ readonly heading: string; readonly paragraphs: ReadonlyArray<string> }>
  readonly examples?: ReadonlyArray<RuleExample>
}

const decode = Schema.decodeUnknownSync(RuleDescriptionSchema)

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
