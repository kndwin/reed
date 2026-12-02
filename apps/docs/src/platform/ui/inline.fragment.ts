import type { Html } from "@effect/ui/html"
import { Match } from "effect"
import { Text } from "../../components/ui/text.ts"
import { getInlineParts } from "../content/content.pure.ts"

const inlineCode = "padding:0.0625rem 0.3125rem;border-radius:0.25rem;background:var(--gray-3);font-size:0.875em"

export const Inline = <Msg>(h: Html.H<Msg>, text: string) =>
  getInlineParts({ text }).map((part) =>
    Match.value(part.code).pipe(
      Match.when(true, () => Text(h.code, { mono: true }).attr("style", inlineCode).children(part.text)),
      Match.orElse(() => h.span.children(part.text))
    )
  )
