import { Schema } from "effect"
import { RuleExampleSchema } from "./rule-example.schema.ts"

export const RuleTableSchema = Schema.Struct({
  head: Schema.Array(Schema.String),
  rows: Schema.Array(Schema.Array(Schema.String))
})

export const RuleSectionSchema = Schema.Struct({
  heading: Schema.String,
  paragraphs: Schema.Array(Schema.String)
})

export const RuleTextSchema = Schema.Struct({
  title: Schema.String,
  summary: Schema.String,
  category: Schema.optionalKey(Schema.String),
  points: Schema.Array(Schema.String),
  table: Schema.optionalKey(RuleTableSchema),
  sections: Schema.Array(RuleSectionSchema)
})

export const RuleDescriptionSchema = Schema.Struct({
  _tag: Schema.Literal("RuleDescription"),
  text: RuleTextSchema,
  examples: Schema.Array(RuleExampleSchema)
})

export const RuleDescriptionInputSchema = Schema.Struct({
  title: Schema.String,
  summary: Schema.String,
  category: Schema.optionalKey(Schema.String),
  points: Schema.optionalKey(Schema.Array(Schema.String)),
  table: Schema.optionalKey(RuleTableSchema),
  sections: Schema.optionalKey(Schema.Array(RuleSectionSchema)),
  examples: Schema.optionalKey(Schema.Array(RuleExampleSchema))
})
