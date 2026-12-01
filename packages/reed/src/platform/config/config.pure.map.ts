import type { PathInputSchema } from "./config.schema.ts"

export const mapPathToPosix = ({ path }: typeof PathInputSchema.Type): string => path.split("\\").join("/")
