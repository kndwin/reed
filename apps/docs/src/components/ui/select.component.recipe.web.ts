import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as TokenLength from "@weft/design-system/TokenLength"
import * as Tokens from "./tokens.ts"
import { SelectBaseRecipe } from "./select.component.recipe.ts"

export const SelectWebRecipe = Recipe.makeOverride(
  SelectBaseRecipe,
  Web.Target
)({
  base: {
    trigger: {
      boxSizing: Web.BoxSizing.BorderBox,
      borderRadius: Tokens.Radius.Control,
      cursor: Web.Cursor.Pointer,
      transitionProperty: Web.TransitionProperty({ value: ["border-color"] }),
      states: {
        focusVisible: {
          outlineStyle: Web.OutlineStyle.Solid,
          outlineWidth: Tokens.Stroke.Focus,
          outlineOffset: Tokens.Stroke.FocusOffset,
          outlineColor: Tokens.Accent({ value: 8 })
        },
        disabled: { cursor: Web.Cursor.NotAllowed }
      }
    },
    popup: {
      boxSizing: Web.BoxSizing.BorderBox,
      minWidth: TokenLength.makeCalc`var(--anchor-width)`,
      borderRadius: Tokens.Radius.Control,
      boxShadow: Tokens.Shadow.Control,
      outlineStyle: Web.OutlineStyle.None
    },
    itemSwatch: { borderRadius: Tokens.Radius.Full },
    item: {
      borderRadius: Tokens.Radius.Control,
      cursor: Web.Cursor.Pointer,
      outlineStyle: Web.OutlineStyle.None,
      states: { disabled: { cursor: Web.Cursor.NotAllowed } }
    }
  }
})
