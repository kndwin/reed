import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as Tokens from "./tokens.ts"
import { FileTreeBaseRecipe } from "./file-tree.component.recipe.ts"

export const FileTreeWebRecipe = Recipe.makeOverride(
  FileTreeBaseRecipe,
  Web.Target
)({
  base: {
    root: { boxSizing: Web.BoxSizing.BorderBox, listStyle: Web.ListStyle.None },
    group: { listStyle: Web.ListStyle.None, paddingInlineStart: Tokens.Spacing({ value: 4 }) },
    row: {
      borderRadius: Tokens.Radius.Control,
      cursor: Web.Cursor.Pointer,
      outlineStyle: Web.OutlineStyle.None,
      userSelect: Web.UserSelect.None,
      states: {
        focusVisible: {
          outlineStyle: Web.OutlineStyle.Solid,
          outlineWidth: Tokens.Stroke.Focus,
          outlineColor: Tokens.Accent({ value: 8 })
        }
      }
    }
  }
})
