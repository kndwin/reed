import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import { RecordCastLint } from "./record.rule-lint.ts"

export const NoRecordCastsRule = Rule.make({
  id: "no-record-casts",
  description: RuleDescription.make({
    title: "No record casts",
    summary: "`value as Record<string, unknown>` hides an unchecked shape. Check the field, or decode the whole value.",
    examples: [
      RuleExample.make({
        code: `import { Predicate } from "effect"

export const getId = (value: unknown) => (Predicate.hasProperty(value, "id") && value.id) || undefined`
      }),
      RuleExample.make({
        title: "a record cast",
        code: `export const getId = (value: unknown) => (value as Record<string, unknown>)["id"]`,
        flags: RecordCastLint
      })
    ]
  }),
  linting: [RecordCastLint]
})
