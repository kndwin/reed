import type { TrimmedTitleInputSchema } from "./todo.schema.ts"

export const getTrimmedTitle = ({ title }: typeof TrimmedTitleInputSchema.Type): string =>
  title.trim().replace(/\s+/g, " ")
