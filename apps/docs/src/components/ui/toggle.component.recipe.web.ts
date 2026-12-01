import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as Tokens from "./tokens.ts"
import { ToggleBaseRecipe } from "./toggle.component.recipe.ts"

export const ToggleWebRecipe = Recipe.makeOverride(
  ToggleBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      borderRadius: Tokens.Radius.Control,
      cursor: Web.Cursor.Pointer,
      transitionProperty: Web.TransitionProperty({ value: ["background-color", "color"] }),
      states: {
        focusVisible: {
          outlineStyle: Web.OutlineStyle.Solid,
          outlineWidth: Tokens.Stroke.Focus,
          outlineOffset: Tokens.Stroke.FocusOffset,
          outlineColor: Tokens.Accent({ value: 8 })
        },
        disabled: { cursor: Web.Cursor.NotAllowed }
      }
    }
  }
})
