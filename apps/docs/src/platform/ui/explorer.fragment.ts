import type { Html } from "@effect/ui/html"
import type { Content } from "@effect/ui/View"
import { Match } from "effect"
import { CodeBlock } from "../../components/ui/code-block.ts"
import { HStack, VStack } from "../../components/ui/stack.ts"
import { Section } from "../../components/ui/section.ts"
import { Text } from "../../components/ui/text.ts"
import { getExplorerFile, getFileTree } from "../content/content.pure.ts"
import type { ExplorerFile, FileTreeNode } from "../content/content.schema.ts"

export interface ExplorerLinks<Msg> {
  readonly chosen: string | undefined
  readonly href: (path: string) => string
  readonly press: ((path: string) => Msg) | undefined
}

const row = "display:flex;align-items:baseline;gap:0.5rem;padding:0.125rem 0.5rem;border-radius:0.375rem"

const TreeNode = <Msg>(
  h: Html.H<Msg>,
  node: FileTreeNode,
  files: ReadonlyArray<ExplorerFile>,
  shown: string | undefined,
  collapsed: ReadonlyArray<string>,
  links: ExplorerLinks<Msg>
): Content<Msg> =>
  Match.value(node.children.length > 0).pipe(
    Match.when(true, () =>
      h.details
        .attr(
          "open",
          ((!collapsed.includes(node.path) || shown?.startsWith(`${node.path}/`) === true) && "open") || undefined
        )
        .children(
          h.summary
            .attr("style", `${row};cursor:pointer`)
            .children(Text(h.span, { size: "2", mono: true, weight: "medium" }).children(`${node.name}/`)),
          h.div
            .attr(
              "style",
              "padding-inline-start:0.375rem;border-inline-start:1px solid var(--gray-4);margin-inline-start:0.875rem"
            )
            .children(...node.children.map((child) => TreeNode(h, child, files, shown, collapsed, links)))
        )
    ),
    Match.orElse(() => {
      const kind = files.find((file) => file.path === node.path)?.kind
      const current = node.path === shown
      const link = h.a.attr("href", links.href(node.path))
      const press = links.press
      return Match.value(press)
        .pipe(
          Match.when(undefined, () => link),
          Match.orElse((toMessage) => link.on("click", () => toMessage(node.path), { preventDefault: true }))
        )
        .attr("aria-current", (current && "page") || undefined)
        .attr(
          "style",
          `${row};justify-content:space-between;text-decoration:none;color:inherit;${(current && "background:var(--gray-4)") || ""}`
        )
        .children(
          Text(h.span, { size: "2", mono: true, weight: (current && "semibold") || "regular" })
            .attr("style", "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0")
            .attr("title", node.path)
            .children(node.name),
          ...((kind !== undefined && [
            Text(h.span, { size: "1", tone: "muted" }).attr("style", "white-space:nowrap;flex:none").children(kind)
          ]) ||
            [])
        )
    })
  )

export const Explorer = <Msg>(
  h: Html.H<Msg>,
  key: string,
  block: {
    readonly title: string
    readonly files: ReadonlyArray<ExplorerFile>
    readonly open: string
    readonly collapsed: ReadonlyArray<string>
  },
  links: ExplorerLinks<Msg>
) => {
  const shown = getExplorerFile({ files: block.files, open: block.open, chosen: links.chosen })
  return HStack(h.div, { gap: "4", align: "start", wrap: true })
    .class("reed-explorer")
    .children(
      Section(h.nav, { surface: "card", pad: "2", gap: "1" })
        .attr("aria-label", `Files in ${block.title}`)
        .attr(
          "style",
          "flex:1 1 20rem;max-width:22rem;position:sticky;top:4.5rem;max-height:calc(100vh - 6rem);overflow:auto"
        )
        .children(
          Text(h.div, { size: "1", weight: "semibold", tone: "muted", caps: true })
            .attr("style", "padding:0.25rem 0.5rem")
            .children(block.title),
          ...getFileTree({ paths: block.files.map((file) => file.path) }).map((node) =>
            TreeNode(h, node, block.files, shown?.path, block.collapsed, links)
          )
        ),
      VStack(h.div, { gap: "2" })
        .attr("style", "flex:999 1 26rem;min-width:0")
        .children(
          ...Match.value(shown).pipe(
            Match.when(undefined, () => []),
            Match.orElse((file) => [
              HStack(h.div, { gap: "2", align: "baseline", wrap: true }).children(
                ...((file.kind !== undefined && [
                  Text(h.span, { size: "2", weight: "semibold" }).children(file.kind)
                ]) ||
                  []),
                ...((file.note !== undefined && [Text(h.span, { size: "2", tone: "muted" }).children(file.note)]) || [])
              ),
              CodeBlock(h, {
                code: file.code,
                title: file.path,
                language: file.language,
                lineNumbers: true,
                key: `${key}-${file.path}`
              })
            ])
          )
        )
    )
}
