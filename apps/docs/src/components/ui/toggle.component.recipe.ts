import * as Recipe from "@weft/design-system/Recipe"
import * as TokenColor from "@weft/design-system/TokenColor"
import * as Variant from "@weft/design-system/Variant"
import { ControlSizeSchema } from "./scales.ts"
import { ToggleParts } from "./toggle.parts.constant.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const ToggleBaseRecipe = Recipe.make(ToggleParts)({
  base: {
    root: {
      display: Style.Display.InlineFlex,
      alignItems: Style.Align.Center,
      justifyContent: Style.Justify.Center,
      gap: Tokens.Spacing({ value: 2 }),
      fontFamily: Tokens.Font.Body,
      fontSize: Tokens.Text({ value: 2 }),
      fontWeight: Tokens.Weight.Medium,
      color: Tokens.Gray({ value: 11 }),
      background: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 1 }), percent: 0 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 6 }), percent: 0 }),
      transitionDuration: Tokens.Motion.Fast,
      states: {
        hover: { background: Tokens.Gray({ value: 3 }), color: Tokens.Gray({ value: 12 }) },
        pressed: {
          background: Tokens.Gray({ value: 3 }),
          color: Tokens.Gray({ value: 12 }),
          borderColor: Tokens.Gray({ value: 6 })
        },
        disabled: { opacity: Style.Opacity({ value: 0.5 }) }
      }
    }
  },
  variants: {
    size: Variant.make(
      ControlSizeSchema,
      {
        1: {
          root: {
            minWidth: Tokens.Size.Control1,
            height: Tokens.Size.Control1,
            paddingInline: Tokens.Spacing({ value: 2 })
          }
        },
        2: {
          root: {
            minWidth: Tokens.Size.Control2,
            height: Tokens.Size.Control2,
            paddingInline: Tokens.Spacing({ value: 3 })
          }
        }
      },
      { default: "2" }
    )
  }
})
