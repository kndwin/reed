import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as Tokens from "./tokens.ts"
import { NavigationMenuBaseRecipe } from "./navigation-menu.component.recipe.ts"

export const NavigationMenuWebRecipe = Recipe.makeOverride(
  NavigationMenuBaseRecipe,
  Web.Target
)({
  base: {
    list: { listStyle: Web.ListStyle.None },
    link: {
      borderRadius: Tokens.Radius.Control,
      transitionProperty: Web.TransitionProperty({ value: ["background-color", "color"] }),
      states: {
        focusVisible: {
          outlineStyle: Web.OutlineStyle.Solid,
          outlineWidth: Tokens.Stroke.Focus,
          outlineOffset: Tokens.Stroke.FocusOffset,
          outlineColor: Tokens.Accent({ value: 8 })
        }
      }
    }
  }
})
