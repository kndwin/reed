import { Schema } from "effect"

export interface FileTreeNode {
  readonly name: string
  readonly tag?: string | undefined
  readonly children?: ReadonlyArray<FileTreeNode> | undefined
}

export const FileTreeNodeSchema: Schema.Codec<FileTreeNode> = Schema.Struct({
  name: Schema.String,
  tag: Schema.optional(Schema.String),
  children: Schema.optional(Schema.Array(Schema.suspend((): Schema.Codec<FileTreeNode> => FileTreeNodeSchema)))
})
