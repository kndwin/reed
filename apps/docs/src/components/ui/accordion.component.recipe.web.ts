import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as TokenLength from "@weft/design-system/TokenLength"
import * as Tokens from "./tokens.ts"
import { AccordionBaseRecipe } from "./accordion.component.recipe.ts"

export const AccordionWebRecipe = Recipe.makeOverride(
  AccordionBaseRecipe,
  Web.Target
)({
  base: {
    item: {
      borderBottomWidth: Tokens.Stroke.Border,
      borderBottomStyle: Style.BorderStyle.Solid,
      borderBottomColor: Tokens.Gray({ value: 6 })
    },
    trigger: {
      cursor: Web.Cursor.Pointer,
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
    icon: { transitionProperty: Web.TransitionProperty({ value: ["transform"] }) },
    panel: {
      height: TokenLength.makeCalc`var(--accordion-panel-height)`,
      transitionProperty: Web.TransitionProperty({ value: ["height"] })
    }
  }
})
