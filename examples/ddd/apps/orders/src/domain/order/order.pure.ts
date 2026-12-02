import type { PlaceableInputSchema } from "./order.schema.ts"

export const getPlaceable = ({ status, cents }: typeof PlaceableInputSchema.Type): boolean =>
  status === "draft" && cents > 0
