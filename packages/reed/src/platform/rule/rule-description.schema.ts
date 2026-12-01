import { Schema } from "effect"

export const RuleTableSchema = Schema.Struct({
  head: Schema.Array(Schema.String),
  rows: Schema.Array(Schema.Array(Schema.String))
})

export const RuleSectionSchema = Schema.Struct({
  heading: Schema.String,
  paragraphs: Schema.Array(Schema.String)
})

export const RuleDescriptionSchema = Schema.Struct({
  title: Schema.String,
  summary: Schema.String,
  category: Schema.optionalKey(Schema.String),
  points: Schema.Array(Schema.String),
  table: Schema.optionalKey(RuleTableSchema),
  sections: Schema.Array(RuleSectionSchema)
})
