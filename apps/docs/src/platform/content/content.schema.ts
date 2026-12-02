import { Schema } from "effect"
import {
  StepDiagramEdgeSchema,
  StepDiagramNodeSchema,
  StepDiagramStepSchema
} from "../../components/ui/step-diagram.schema.ts"

export const LanguageSchema = Schema.Literals(["ts", "shell", "plain"])

export const CodeFileSchema = Schema.Struct({ name: Schema.String, code: Schema.String, language: LanguageSchema })
export type CodeFile = typeof CodeFileSchema.Type

export const EntrySchema = Schema.Struct({
  title: Schema.String,
  text: Schema.String,
  code: Schema.optionalKey(Schema.String)
})
export type Entry = typeof EntrySchema.Type

export const ExampleSchema = Schema.Struct({
  title: Schema.String,
  file: Schema.optionalKey(Schema.String),
  code: Schema.String,
  flags: Schema.optionalKey(Schema.String)
})
export type Example = typeof ExampleSchema.Type

export const TextBlockSchema = Schema.TaggedStruct("Text", { text: Schema.String })
export const NoticeBlockSchema = Schema.TaggedStruct("Notice", { text: Schema.String })
export const ListBlockSchema = Schema.TaggedStruct("List", { items: Schema.Array(Schema.String) })
export const TableBlockSchema = Schema.TaggedStruct("Table", {
  head: Schema.Array(Schema.String),
  rows: Schema.Array(Schema.Array(Schema.String))
})
export const CodeBlockSchema = Schema.TaggedStruct("Code", {
  code: Schema.String,
  title: Schema.optionalKey(Schema.String),
  language: LanguageSchema
})
export const FilesBlockSchema = Schema.TaggedStruct("Files", { files: Schema.Array(CodeFileSchema) })

export const ExplorerFileSchema = Schema.Struct({
  path: Schema.String,
  code: Schema.String,
  language: LanguageSchema,
  kind: Schema.optionalKey(Schema.String),
  note: Schema.optionalKey(Schema.String)
})
export type ExplorerFile = typeof ExplorerFileSchema.Type

export const ExplorerBlockSchema = Schema.TaggedStruct("Explorer", {
  title: Schema.String,
  files: Schema.Array(ExplorerFileSchema),
  open: Schema.String,
  collapsed: Schema.Array(Schema.String)
})

export const DemoFileStateSchema = Schema.Literals(["kept", "added", "flagged"])

export const DemoFileSchema = Schema.Struct({
  path: Schema.String,
  kind: Schema.String,
  state: DemoFileStateSchema
})
export type DemoFile = typeof DemoFileSchema.Type

export const DemoFolderSchema = Schema.Struct({ folder: Schema.String, files: Schema.Array(DemoFileSchema) })
export type DemoFolder = typeof DemoFolderSchema.Type

export const DemoStepSchema = Schema.Struct({
  title: Schema.String,
  clip: Schema.String,
  caption: Schema.String,
  files: Schema.Array(DemoFileSchema),
  code: CodeFileSchema,
  output: Schema.String,
  clean: Schema.Boolean
})
export type DemoStep = typeof DemoStepSchema.Type

export const DemoBlockSchema = Schema.TaggedStruct("Demo", { steps: Schema.Array(DemoStepSchema) })

export const DemoStepInputSchema = Schema.Struct({ count: Schema.Number, chosen: Schema.UndefinedOr(Schema.String) })

export const DemoOutputInputSchema = Schema.Struct({ output: Schema.String })

export const DemoFoldersInputSchema = Schema.Struct({ files: Schema.Array(DemoFileSchema) })

export interface FileTreeNode {
  readonly name: string
  readonly path: string
  readonly children: ReadonlyArray<FileTreeNode>
}

export const FileTreeNodeSchema: Schema.Codec<FileTreeNode> = Schema.Struct({
  name: Schema.String,
  path: Schema.String,
  children: Schema.Array(Schema.suspend((): Schema.Codec<FileTreeNode> => FileTreeNodeSchema))
})

export const FileTreeInputSchema = Schema.Struct({ paths: Schema.Array(Schema.String) })

export const ExplorerSelectionInputSchema = Schema.Struct({
  files: Schema.Array(ExplorerFileSchema),
  open: Schema.String,
  chosen: Schema.UndefinedOr(Schema.String)
})
export const EntriesBlockSchema = Schema.TaggedStruct("Entries", { entries: Schema.Array(EntrySchema) })
export const ExamplesBlockSchema = Schema.TaggedStruct("Examples", { examples: Schema.Array(ExampleSchema) })
export const DiagramBlockSchema = Schema.TaggedStruct("Diagram", {
  title: Schema.String,
  idle: Schema.String,
  width: Schema.Number,
  height: Schema.Number,
  nodes: Schema.Array(StepDiagramNodeSchema),
  edges: Schema.Array(StepDiagramEdgeSchema),
  steps: Schema.Array(StepDiagramStepSchema)
})

export const BlockSchema = Schema.Union([
  TextBlockSchema,
  NoticeBlockSchema,
  ListBlockSchema,
  TableBlockSchema,
  CodeBlockSchema,
  FilesBlockSchema,
  EntriesBlockSchema,
  ExamplesBlockSchema,
  DiagramBlockSchema,
  ExplorerBlockSchema,
  DemoBlockSchema
])
export type Block = typeof BlockSchema.Type

export const PageSectionSchema = Schema.Struct({ heading: Schema.String, blocks: Schema.Array(BlockSchema) })
export type PageSection = typeof PageSectionSchema.Type

export const AreaSchema = Schema.Literals(["Guide", "Examples", "Rules", "Reference"])
export type Area = typeof AreaSchema.Type

export const HeroActionSchema = Schema.Struct({
  label: Schema.String,
  area: AreaSchema,
  id: Schema.String,
  primary: Schema.Boolean
})
export type HeroAction = typeof HeroActionSchema.Type

export const HeroSchema = Schema.Struct({
  name: Schema.String,
  tagline: Schema.String,
  actions: Schema.Array(HeroActionSchema)
})
export type Hero = typeof HeroSchema.Type

export const PageSchema = Schema.Struct({
  id: Schema.String,
  area: AreaSchema,
  section: Schema.String,
  title: Schema.String,
  lead: Schema.String,
  hero: Schema.optionalKey(HeroSchema),
  intro: Schema.Array(BlockSchema),
  sections: Schema.Array(PageSectionSchema)
})
export type Page = typeof PageSchema.Type

export const InlinePartSchema = Schema.Struct({ code: Schema.Boolean, text: Schema.String })
export type InlinePart = typeof InlinePartSchema.Type

export const TextInputSchema = Schema.Struct({ text: Schema.String })

export const PagesInputSchema = Schema.Struct({ pages: Schema.Array(PageSchema) })

export const AreaPagesInputSchema = Schema.Struct({ pages: Schema.Array(PageSchema), area: AreaSchema })

export const NeighboursInputSchema = Schema.Struct({ pages: Schema.Array(PageSchema), id: Schema.String })

export const BlockInputSchema = Schema.Struct({ block: BlockSchema })

export const PageInputSchema = Schema.Struct({ page: PageSchema })

export const DemoNextInputSchema = Schema.Struct({
  page: Schema.UndefinedOr(PageSchema),
  chosen: Schema.UndefinedOr(Schema.String)
})
