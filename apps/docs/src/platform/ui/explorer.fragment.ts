import type { Html } from "effect/ui/html"
import { Match } from "effect"
import { CodeBlock } from "../../components/ui/code-block.ts"
import { HStack, VStack } from "../../components/ui/stack.ts"
import { Section } from "../../components/ui/section.ts"
import { Text } from "../../components/ui/text.ts"
import { FileTree } from "../../components/ui/file-tree.ts"
import { getExpanded, getExplorerFile, getFileTree, getFolderPaths, getWeftTree } from "../content/content.pure.ts"
import type { ExplorerFile } from "../content/content.schema.ts"

export interface ExplorerLinks<Msg> {
  readonly chosen: string | undefined
  readonly folders: { readonly [path: string]: boolean }
  readonly press: (path: string) => Msg
  readonly toggle: (event: { readonly path: string; readonly open: boolean }) => Msg
}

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
  const tree = getFileTree({ paths: block.files.map((file) => file.path) })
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
          FileTree(h, {
            label: `Files in ${block.title}`,
            nodes: getWeftTree({ nodes: tree, files: block.files }),
            expanded: getExpanded({
              folders: getFolderPaths({ nodes: tree }),
              overrides: links.folders,
              closed: block.collapsed,
              shown: shown?.path
            }),
            selected: shown?.path,
            onToggle: links.toggle,
            onSelect: ({ path }) => links.press(path)
          })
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
