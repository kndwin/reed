import { Schema } from "effect"
import { PageSchema } from "../content/content.schema.ts"

export const AllPagesInputSchema = Schema.Struct({ all: Schema.Array(PageSchema) })

export const ShellInputSchema = Schema.Struct({ shell: Schema.String })

export const PageShellInputSchema = Schema.Struct({ page: PageSchema, shell: Schema.String })

export const ShellFilesInputSchema = Schema.Struct({ all: Schema.Array(PageSchema), shell: Schema.String })

export const RedirectsInputSchema = Schema.Struct({
  redirects: Schema.Array(Schema.Struct({ from: Schema.String, to: Schema.String }))
})
