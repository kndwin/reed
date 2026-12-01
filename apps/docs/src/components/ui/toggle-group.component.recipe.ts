import * as Recipe from "@weft/design-system/Recipe"
import { ToggleGroupParts } from "./toggle-group.parts.constant.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const ToggleGroupBaseRecipe = Recipe.make(ToggleGroupParts)({
  base: {
    root: {
      display: Style.Display.InlineFlex,
      gap: Tokens.Spacing({ value: 1 }),
      padding: Tokens.Spacing({ value: 1 }),
      background: Tokens.Gray({ value: 1 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 }),
      states: {
        vertical: { flexDirection: Style.FlexDirection.Column },
        disabled: { opacity: Style.Opacity({ value: 0.6 }) }
      }
    }
  }
})
