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

export const SessionFileStateSchema = Schema.Literals(["kept", "added", "changed", "flagged", "deleted"])

export const LineMarkSchema = Schema.Literals(["added", "removed", "highlighted"])

export const SessionFileSchema = Schema.Struct({
  path: Schema.String,
  kind: Schema.String,
  state: SessionFileStateSchema,
  code: Schema.String,
  marks: Schema.Record(Schema.String, LineMarkSchema)
})
export type SessionFile = typeof SessionFileSchema.Type

export const SessionRoleSchema = Schema.Literals(["user", "agent", "edit", "check"])

export const SessionEntrySchema = Schema.Struct({
  role: SessionRoleSchema,
  text: Schema.String,
  clean: Schema.Boolean,
  open: Schema.String,
  files: Schema.Array(SessionFileSchema)
})
export type SessionEntry = typeof SessionEntrySchema.Type

export const SessionBlockSchema = Schema.TaggedStruct("Session", {
  title: Schema.String,
  entries: Schema.Array(SessionEntrySchema)
})

export const SessionFilesInputSchema = Schema.Struct({ files: Schema.Array(SessionFileSchema) })

export const SessionFileInputSchema = Schema.Struct({ file: SessionFileSchema })

export const SessionOpenInputSchema = Schema.Struct({
  entry: SessionEntrySchema,
  chosen: Schema.UndefinedOr(Schema.String)
})

export const LineDiffInputSchema = Schema.Struct({ before: Schema.String, after: Schema.String })

export const DiffLineSchema = Schema.Struct({ text: Schema.String, mark: Schema.UndefinedOr(LineMarkSchema) })
export type DiffLine = typeof DiffLineSchema.Type

export const SessionFrameInputSchema = Schema.Struct({
  entries: Schema.Array(SessionEntrySchema),
  step: Schema.Number,
  chosen: Schema.UndefinedOr(Schema.String)
})

export const SessionFrameSchema = Schema.Struct({
  file: SessionFileSchema,
  code: Schema.String,
  startLine: Schema.Number,
  marks: Schema.Record(Schema.String, LineMarkSchema),
  editing: Schema.Boolean
})
export type SessionFrame = typeof SessionFrameSchema.Type

export const SessionStepInputSchema = Schema.Struct({ entries: Schema.Array(SessionEntrySchema), step: Schema.Number })

export const FindingSchema = Schema.Struct({ where: Schema.String, rule: Schema.String, message: Schema.String })

export const CheckReportSchema = Schema.Struct({
  clean: Schema.Boolean,
  summary: Schema.String,
  findings: Schema.Array(FindingSchema)
})
export type CheckReport = typeof CheckReportSchema.Type

export const SessionEntryInputSchema = Schema.Struct({ entry: SessionEntrySchema })

export const SessionDelayInputSchema = Schema.Struct({ entry: SessionEntrySchema, last: Schema.Boolean })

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
  SessionBlockSchema
])
export type Block = typeof BlockSchema.Type

export const SectionLinkSchema = Schema.Struct({ label: Schema.String, href: Schema.String })

export const PageSectionSchema = Schema.Struct({
  heading: Schema.String,
  blocks: Schema.Array(BlockSchema),
  link: Schema.optionalKey(SectionLinkSchema)
})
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

export const WeftTreeInputSchema = Schema.Struct({
  nodes: Schema.Array(FileTreeNodeSchema),
  files: Schema.Array(ExplorerFileSchema)
})

export const FolderPathsInputSchema = Schema.Struct({ nodes: Schema.Array(FileTreeNodeSchema) })

export const ExpandedInputSchema = Schema.Struct({
  folders: Schema.Array(Schema.String),
  overrides: Schema.Record(Schema.String, Schema.Boolean),
  closed: Schema.Array(Schema.String),
  shown: Schema.UndefinedOr(Schema.String)
})
